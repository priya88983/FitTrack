import User from "../../models/User.js";
import Workout from "../../models/Workout.js";
import { retrieveRelevantKnowledge } from "./retriever.js";

export const buildRAGContext = async (userId, query) => {
  // Safe user profile
  const user = await User.findById(userId).select(
    "name age diet"
  );

  // Recent workout history
  const workouts = await Workout.find({
    user: userId,
  })
    .sort({ date: -1 })
    .limit(15);

  // Retrieve semantic knowledge
  const knowledge = await retrieveRelevantKnowledge(
    query,
    3
  );

  const workoutContext = workouts.map((workout) => ({
    category: workout.category,
    workoutName: workout.workoutName,
    sets: workout.sets,
    reps: workout.reps,
    weight: workout.weight,
    duration: workout.duration,
    caloriesBurned: workout.caloriesBurned,
    date: workout.date,
  }));

  const knowledgeContext = knowledge.map((item) => ({
    title: item.title,
    content: item.content,
    category: item.category,
    source: item.source,
    score: item.score,
  }));

  return {
    user,
    workouts: workoutContext,
    knowledge: knowledgeContext,
  };
};