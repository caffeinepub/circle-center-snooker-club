import Text "mo:core/Text";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // --- Types and Modules ---

  module Booking {
    public type Status = {
      #pending;
      #confirmed;
      #cancelled;
    };

    public func compare(booking1 : Booking, booking2 : Booking) : Order.Order {
      switch (Text.compare(booking1.email, booking2.email)) {
        case (#equal) { Int.compare(booking1.date, booking2.date) };
        case (order) { order };
      };
    };
  };

  type Booking = {
    id : Nat;
    name : Text;
    phone : Text;
    email : Text;
    date : Time.Time;
    timeSlot : Text;
    durationHours : Nat;
    tableNumber : Nat;
    notes : Text;
    status : Booking.Status;
  };

  type PricingPlan = {
    id : Nat;
    name : Text;
    price : Nat;
    period : Text;
    features : [Text];
  };

  type ContactInfo = {
    address : Text;
    phone : Text;
    email : Text;
    hours : Text;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
  };

  // --- State Variables ---

  let bookings = Map.empty<Nat, Booking>();
  let pricingPlans = Map.empty<Nat, PricingPlan>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var contactInfo : ContactInfo = {
    address = "Default Address";
    phone = "Default Phone";
    email = "Default Email";
    hours = "Default Hours";
  };

  var nextBookingId = 0;
  let accessControlState = AccessControl.initState();

  // --- Authorization Mixin ---

  include MixinAuthorization(accessControlState);

  // --- User Profile Functions ---

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // --- Booking Functions ---

  public shared ({ caller }) func createBooking(booking : Booking) : async Nat {
    // Allow any user including guests to create bookings
    let newId = nextBookingId;
    nextBookingId += 1;
    let newBooking : Booking = {
      booking with
      id = newId;
      status = #pending;
    };
    bookings.add(newId, newBooking);
    newId;
  };

  public query ({ caller }) func getBookingsByEmail(email : Text) : async [Booking] {
    // Verify caller owns the email or is admin
    let isOwner = switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) { profile.email == email };
    };

    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own bookings");
    };

    bookings.values().toArray().filter(func(b) { b.email == email }).sort();
  };

  public query ({ caller }) func adminGetAllBookings() : async [Booking] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all bookings");
    };
    bookings.values().toArray().sort();
  };

  public shared ({ caller }) func adminUpdateBookingStatus(bookingId : Nat, status : Booking.Status) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update booking status");
    };
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Invalid booking id: " # bookingId.toText()) };
      case (?booking) {
        bookings.add(bookingId, { booking with status });
      };
    };
  };

  public shared ({ caller }) func cancelBooking(bookingId : Nat) : async () {
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Invalid booking id: " # bookingId.toText()) };
      case (?booking) {
        // Verify caller owns the booking or is admin
        let isOwner = switch (userProfiles.get(caller)) {
          case (null) { false };
          case (?profile) { profile.email == booking.email };
        };

        if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only cancel your own bookings");
        };

        bookings.add(bookingId, { booking with status = #cancelled });
      };
    };
  };

  // --- Pricing Functions ---

  public query ({ caller }) func listPricingPlans() : async [PricingPlan] {
    pricingPlans.values().toArray();
  };

  public shared ({ caller }) func adminUpsertPricingPlan(plan : PricingPlan) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update pricing plans");
    };
    pricingPlans.add(plan.id, plan);
  };

  // --- Contact Functions ---

  public query ({ caller }) func getContactInfo() : async ContactInfo {
    contactInfo;
  };

  public shared ({ caller }) func adminUpdateContactInfo(info : ContactInfo) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update contact info");
    };
    contactInfo := info;
  };
};
