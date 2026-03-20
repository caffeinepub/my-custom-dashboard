import Map "mo:core/Map";
import Text "mo:core/Text";
import List "mo:core/List";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

actor {
  type Profile = {
    displayName : Text;
    themeColor : Text;
  };

  type Task = {
    description : Text;
    completed : Bool;
  };

  module Task {
    public func compare(task1 : Task, task2 : Task) : Order.Order {
      Text.compare(task1.description, task2.description);
    };
  };

  let profiles = Map.empty<Principal, Profile>();
  let tasks = Map.empty<Principal, List.List<Task>>();

  // Profile Management
  public shared ({ caller }) func setProfile(displayName : Text, themeColor : Text) : async () {
    let profile = {
      displayName;
      themeColor;
    };
    profiles.add(caller, profile);
  };

  public query ({ caller }) func getProfile() : async Profile {
    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };
  };

  // Task Management
  public shared ({ caller }) func addTask(description : Text) : async () {
    let newTask : Task = {
      description;
      completed = false;
    };

    let userTasks = switch (tasks.get(caller)) {
      case (null) { List.empty<Task>() };
      case (?existingTasks) { existingTasks };
    };

    userTasks.add(newTask);
    tasks.add(caller, userTasks);
  };

  public query ({ caller }) func getTasks() : async [Task] {
    switch (tasks.get(caller)) {
      case (null) { [] };
      case (?userTasks) { userTasks.toArray().sort() };
    };
  };

  public shared ({ caller }) func deleteTask(description : Text) : async () {
    let userTasks = switch (tasks.get(caller)) {
      case (null) { Runtime.trap("No tasks found") };
      case (?existingTasks) { existingTasks };
    };

    let filteredTasks = userTasks.filter(
      func(task) {
        task.description != description;
      }
    );

    tasks.add(caller, filteredTasks);
  };
};
