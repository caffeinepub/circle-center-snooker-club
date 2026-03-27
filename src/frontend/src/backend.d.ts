import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Booking {
    id: bigint;
    status: Status;
    date: Time;
    name: string;
    durationHours: bigint;
    tableNumber: bigint;
    email: string;
    notes: string;
    phone: string;
    timeSlot: string;
}
export interface PricingPlan {
    id: bigint;
    features: Array<string>;
    period: string;
    name: string;
    price: bigint;
}
export interface ContactInfo {
    hours: string;
    email: string;
    address: string;
    phone: string;
}
export interface UserProfile {
    name: string;
    email: string;
}
export enum Status {
    cancelled = "cancelled",
    pending = "pending",
    confirmed = "confirmed"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    adminGetAllBookings(): Promise<Array<Booking>>;
    adminUpdateBookingStatus(bookingId: bigint, status: Status): Promise<void>;
    adminUpdateContactInfo(info: ContactInfo): Promise<void>;
    adminUpsertPricingPlan(plan: PricingPlan): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    cancelBooking(bookingId: bigint): Promise<void>;
    createBooking(booking: Booking): Promise<bigint>;
    getBookingsByEmail(email: string): Promise<Array<Booking>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getContactInfo(): Promise<ContactInfo>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listPricingPlans(): Promise<Array<PricingPlan>>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
