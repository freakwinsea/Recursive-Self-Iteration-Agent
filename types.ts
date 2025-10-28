
export type AgentId = string;
export type KernelVersion = string;
export type IsoTime = string;
export type UUID = string;

export interface IdentityKernel {
    agentId: AgentId;
    version: KernelVersion;
    text: string;
    metadata: {
        createdAt: IsoTime;
        parentVersion: KernelVersion | null;
        author: "system" | "agent" | "human";
        rationale: string;
    };
}

export interface Lesson {
    id: UUID;
    agentId: AgentId;
    turnId: UUID;
    kernelVersion: KernelVersion;
    text: string;
    createdAt: IsoTime;
}

export interface Turn {
    id: UUID;
    stimulus: string;
    output: string;
    isUser: boolean;
}

export interface Reflection {
    id: UUID;
    agentId: AgentId;
    kernelVersion: KernelVersion;
    turnId: UUID;
    analysis: string;
    proposeKernelUpdate: boolean;
    proposedKernelText: string | null;
    proposedRationale: string | null;
    createdAt: IsoTime;
}

export interface Status {
    reflecting: boolean;
    learning: boolean;
}
