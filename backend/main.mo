import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Migration "migration";

(with migration = Migration.run)
actor {
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type VideoID = Nat;
  type AdID = Nat;

  type Video = {
    id : VideoID;
    title : Text;
    description : Text;
    thumbnail : Storage.ExternalBlob;
    video : Storage.ExternalBlob;
    uploadTimestamp : Time.Time;
    viewCount : Nat;
    owner : Principal;
  };

  type AdPlacementType = {
    #pre_roll;
    #mid_roll;
    #post_roll;
  };

  type Ad = {
    id : AdID;
    title : Text;
    advertiser : Text;
    adMedia : Storage.ExternalBlob;
    clickThroughUrl : Text;
    durationSeconds : Nat;
    placementType : AdPlacementType;
  };

  public type UserProfile = {
    name : Text;
  };

  var nextVideoId = 0;
  var nextAdId = 0;

  let videos = Map.empty<VideoID, Video>();
  let ads = Map.empty<AdID, Ad>();
  let videoAds = Map.empty<VideoID, [AdID]>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User profile management

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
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

  // Video management

  public shared ({ caller }) func uploadVideo(
    title : Text,
    description : Text,
    thumbnail : Storage.ExternalBlob,
    video : Storage.ExternalBlob,
  ) : async VideoID {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload videos");
    };

    let videoId = nextVideoId;
    nextVideoId += 1;

    let newVideo : Video = {
      id = videoId;
      title;
      description;
      thumbnail;
      video;
      uploadTimestamp = Time.now();
      viewCount = 0;
      owner = caller;
    };

    videos.add(videoId, newVideo);
    videoId;
  };

  // Ad management - admin only

  public shared ({ caller }) func createAd(
    title : Text,
    advertiser : Text,
    adMedia : Storage.ExternalBlob,
    clickThroughUrl : Text,
    durationSeconds : Nat,
    placementType : AdPlacementType,
  ) : async AdID {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create ads");
    };

    let adId = nextAdId;
    nextAdId += 1;

    let ad : Ad = {
      id = adId;
      title;
      advertiser;
      adMedia;
      clickThroughUrl;
      durationSeconds;
      placementType;
    };

    ads.add(adId, ad);
    adId;
  };

  public shared ({ caller }) func attachAdToVideo(videoId : VideoID, adId : AdID) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can attach ads to videos");
    };

    if (not videos.containsKey(videoId)) {
      Runtime.trap("Video not found");
    };
    if (not ads.containsKey(adId)) {
      Runtime.trap("Ad not found");
    };

    let currentAds = switch (videoAds.get(videoId)) {
      case (null) { [] };
      case (?adList) { adList };
    };

    videoAds.add(videoId, currentAds.concat([adId]));
  };

  // Public read functions - no authorization required

  public query func getVideo(videoId : VideoID) : async Video {
    switch (videos.get(videoId)) {
      case (null) { Runtime.trap("Video not found") };
      case (?video) { video };
    };
  };

  public query func getAd(adId : AdID) : async Ad {
    switch (ads.get(adId)) {
      case (null) { Runtime.trap("Ad not found") };
      case (?ad) { ad };
    };
  };

  func getAdsForVideo(videoId : VideoID) : [Ad] {
    switch (videoAds.get(videoId)) {
      case (null) { [] };
      case (?adIds) {
        let iter = adIds.values();
        let adList = iter.map(
          func(id) {
            switch (ads.get(id)) {
              case (?ad) { ad };
              case (null) { Runtime.trap("Ad not found") };
            };
          }
        ).toArray();
        adList;
      };
    };
  };

  public query func getVideoAds(videoId : VideoID) : async [Ad] {
    getAdsForVideo(videoId);
  };

  public query ({ caller }) func isAdmin(principal : Principal) : async Bool {
    AccessControl.isAdmin(accessControlState, principal);
  };
};
