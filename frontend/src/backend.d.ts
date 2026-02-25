import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Video {
    id: VideoID;
    title: string;
    thumbnail: ExternalBlob;
    video: ExternalBlob;
    owner: Principal;
    description: string;
    uploadTimestamp: Time;
    viewCount: bigint;
}
export interface Ad {
    id: AdID;
    title: string;
    clickThroughUrl: string;
    adMedia: ExternalBlob;
    placementType: AdPlacementType;
    durationSeconds: bigint;
    advertiser: string;
}
export type Time = bigint;
export type VideoID = bigint;
export type AdID = bigint;
export interface UserProfile {
    name: string;
}
export enum AdPlacementType {
    post_roll = "post_roll",
    mid_roll = "mid_roll",
    pre_roll = "pre_roll"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    attachAdToVideo(videoId: VideoID, adId: AdID): Promise<void>;
    createAd(title: string, advertiser: string, adMedia: ExternalBlob, clickThroughUrl: string, durationSeconds: bigint, placementType: AdPlacementType): Promise<AdID>;
    getAd(adId: AdID): Promise<Ad>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVideo(videoId: VideoID): Promise<Video>;
    getVideoAds(videoId: VideoID): Promise<Array<Ad>>;
    isAdmin(principal: Principal): Promise<boolean>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    uploadVideo(title: string, description: string, thumbnail: ExternalBlob, video: ExternalBlob): Promise<VideoID>;
}
