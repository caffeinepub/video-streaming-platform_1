import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import Time "mo:core/Time";

module {
  type VideoID = Nat;
  type AdID = Nat;

  type OldActor = {
    nextVideoId : Nat;
    nextAdId : Nat;
    videos : Map.Map<VideoID, OldVideo>;
    ads : Map.Map<AdID, OldAd>;
    videoAds : Map.Map<VideoID, [AdID]>;
  };

  type OldVideo = {
    id : VideoID;
    title : Text;
    description : Text;
    thumbnailUrl : Text;
    videoUrl : Text;
    uploadTimestamp : Int;
    viewCount : Nat;
    owner : Principal;
  };

  type AdPlacementType = {
    #pre_roll;
    #mid_roll;
    #post_roll;
  };

  type OldAd = {
    id : AdID;
    title : Text;
    advertiser : Text;
    adMediaUrl : Text;
    clickThroughUrl : Text;
    durationSeconds : Nat;
    placementType : AdPlacementType;
  };

  type NewActor = {
    nextVideoId : Nat;
    nextAdId : Nat;
    videos : Map.Map<VideoID, NewVideo>;
    ads : Map.Map<AdID, NewAd>;
    videoAds : Map.Map<VideoID, [AdID]>;
  };

  type NewVideo = {
    id : VideoID;
    title : Text;
    description : Text;
    thumbnail : Storage.ExternalBlob;
    video : Storage.ExternalBlob;
    uploadTimestamp : Time.Time;
    viewCount : Nat;
    owner : Principal;
  };

  type NewAd = {
    id : AdID;
    title : Text;
    advertiser : Text;
    adMedia : Storage.ExternalBlob;
    clickThroughUrl : Text;
    durationSeconds : Nat;
    placementType : AdPlacementType;
  };

  public func run(old : OldActor) : NewActor {
    {
      old with
      ads = Map.empty<AdID, NewAd>();
      videos = Map.empty<VideoID, NewVideo>();
    };
  };
};
