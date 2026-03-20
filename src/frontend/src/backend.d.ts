import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Task {
    completed: boolean;
    description: string;
}
export interface Profile {
    displayName: string;
    themeColor: string;
}
export interface backendInterface {
    addTask(description: string): Promise<void>;
    deleteTask(description: string): Promise<void>;
    getProfile(): Promise<Profile>;
    getTasks(): Promise<Array<Task>>;
    setProfile(displayName: string, themeColor: string): Promise<void>;
}
