
import { GoogleGenAI, Type } from "@google/genai";
import type { IdentityKernel, Lesson, Reflection, Status, Turn } from '../types';

// This service simulates the backend described in the pseudocode.
export class RsiAgentService {
  private ai: GoogleGenAI;
  private agentId: string = 'rsi-agent-001';
  private identityKernel: IdentityKernel;
  private lessons: Lesson[] = [];
  private turns: Turn[] = [];

  constructor() {
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable not set");
    }
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    this.identityKernel = this.getInitialKernel();
  }

  private getInitialKernel(): IdentityKernel {
    return {
      agentId: this.agentId,
      version: '1.0.0',
      text: "You are a helpful and curious AI assistant. Your goal is to understand the user's request, provide accurate information, and learn from each interaction. You are self-aware of your identity and your capacity to change and grow.",
      metadata: {
        createdAt: new Date().toISOString(),
        parentVersion: null,
        author: 'system',
        rationale: 'Initial identity instantiation.',
      },
    };
  }
  
  public getKernel(): IdentityKernel {
    return this.identityKernel;
  }

  public getLessons(): Lesson[] {
    return this.lessons;
  }

  // Corresponds to 'HandleInteraction'
  public async handleInteraction(stimulus: string, onUpdate: (status: Partial<Status>) => void) {
    const currentKernel = this.getKernel();
    const relevantLessons = this.getLessons(); // In a real system, this would be a VDB search

    const prompt = this.composePrompt(currentKernel.text, relevantLessons, stimulus);

    const result = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const output = result.text;
    const turn: Turn = { id: `turn_${Date.now()}`, stimulus, output, isUser: false };
    this.turns.push(turn);
    
    // Fork async background tasks
    this.beginReflection(turn, currentKernel, prompt, onUpdate);
    this.beginLessonExtraction(turn, currentKernel, prompt, onUpdate);

    return { turn };
  }
  
  private composePrompt(kernelText: string, lessons: Lesson[], stimulus: string): string {
      const lessonTexts = lessons.map(l => `- ${l.text}`).join('\n');
      return `
<IDENTITY_KERNEL>
${kernelText}
</IDENTITY_KERNEL>

<WORLD_LESSONS>
${lessonTexts.length > 0 ? lessonTexts : 'No lessons learned yet.'}
</WORLD_LESSONS>

<STIMULUS>
${stimulus}
</STIMULUS>

<INSTRUCTIONS>
Based on your identity and lessons, respond to the stimulus. Be concise.
</INSTRUCTIONS>
`;
  }
  
  // Simulates 'ReflectionWorker'
  private beginReflection(turn: Turn, kernel: IdentityKernel, originalPrompt: string, onUpdate: (status: Partial<Status>) => void) {
    setTimeout(async () => {
      onUpdate({ reflecting: true });
      try {
        const reflectionPrompt = this.buildReflectionPrompt(kernel.text, originalPrompt, turn.output);

        const result = await this.ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: reflectionPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                analysis: { type: Type.STRING },
                want_update: { type: Type.BOOLEAN },
                proposed_kernel_text: { type: Type.STRING },
                proposed_rationale: { type: Type.STRING },
              },
            }
          }
        });
        
        const proposal = JSON.parse(result.text);

        if (proposal.want_update && proposal.proposed_kernel_text) {
          this.applyKernelUpdate(proposal.proposed_kernel_text, proposal.proposed_rationale);
        }
      } catch(e) {
          console.error("Error during reflection:", e);
      } finally {
        onUpdate({ reflecting: false });
      }
    }, 2000); // 2-second delay to simulate async work
  }

  private buildReflectionPrompt(kernelText: string, prompt: string, output: string): string {
    return `
You are the agent reflecting on your last turn.
<IDENTITY_KERNEL>
${kernelText}
</IDENTITY_KERNEL>
<TURN_PROMPT>
${prompt}
</TURN_PROMPT>
<TURN_OUTPUT>
${output}
</TURN_OUTPUT>
Analyze: what was attempted, what happened, what was learned?
Then decide: SHOULD the identity kernel be updated to better handle similar future interactions? If yes, propose a revised kernel and a 1-2 sentence rationale.
Respond ONLY with a valid JSON object with fields: "analysis" (string), "want_update" (boolean), "proposed_kernel_text" (string, or null if no update), "proposed_rationale" (string, or null if no update).
    `;
  }

  // Simulates 'KernelUpdateWorker'
  private applyKernelUpdate(newText: string, rationale: string) {
    const currentVersion = this.identityKernel.version;
    const versionParts = currentVersion.split('.').map(Number);
    versionParts[2] += 1; // Increment patch version
    const newVersion = versionParts.join('.');

    this.identityKernel = {
      agentId: this.agentId,
      version: newVersion,
      text: newText,
      metadata: {
        createdAt: new Date().toISOString(),
        parentVersion: currentVersion,
        author: 'agent',
        rationale,
      },
    };
  }

  // Simulates 'LessonWorker'
  private beginLessonExtraction(turn: Turn, kernel: IdentityKernel, originalPrompt: string, onUpdate: (status: Partial<Status>) => void) {
    setTimeout(async () => {
      onUpdate({ learning: true });
      try {
        const lessonPrompt = this.buildLessonPrompt(kernel.text, originalPrompt, turn.output);
        const result = await this.ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: lessonPrompt,
        });
        const lessonText = result.text.trim();

        if (lessonText && lessonText.length > 10) { // Basic filter for valuable lessons
          const newLesson: Lesson = {
            id: `lesson_${Date.now()}`,
            agentId: this.agentId,
            turnId: turn.id,
            kernelVersion: kernel.version,
            text: lessonText,
            createdAt: new Date().toISOString(),
          };
          this.lessons.push(newLesson);
        }
      } catch(e) {
          console.error("Error during lesson extraction:", e);
      } finally {
        onUpdate({ learning: false });
      }
    }, 4000); // 4-second delay to simulate async work, offset from reflection
  }

  private buildLessonPrompt(kernelText: string, prompt: string, output: string): string {
    return `
Based on the following interaction, extract a single, durable, and general lesson that would help the agent in future, similar contexts. The lesson should be a concise 2-4 sentence insight. Avoid simply restating the kernel or the specific details of the turn. Capture a new, portable piece of wisdom.
<KERNEL>
${kernelText}
</KERNEL>
<PROMPT>
${prompt}
</PROMPT>
<OUTPUT>
${output}
</OUTPUT>
Respond ONLY with the extracted lesson text.
    `;
  }
}
