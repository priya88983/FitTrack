import mongoose from "mongoose";
import dotenv from "dotenv";

import KnowledgeChunk from "../models/KnowledgeChunk.js";
import { createEmbedding } from "../services/rag/embeddingService.js";

dotenv.config();

const knowledge = [
  {
    title: "Progressive Overload",
    category: "strength",
    content:
      "Progressive overload means gradually increasing training difficulty over time. This can include increasing weight, repetitions, sets, or training volume.",
  },

  {
    title: "Workout Recovery",
    category: "recovery",
    content:
      "Muscles need adequate recovery after training. Sleep, nutrition, hydration, and rest days support recovery and performance.",
  },

  {
    title: "Cardio Training",
    category: "cardio",
    content:
      "Cardiovascular exercise improves endurance and heart health. Running, cycling, swimming, and brisk walking are common cardio activities.",
  },

  {
    title: "Protein and Fitness",
    category: "nutrition",
    content:
      "Protein supports muscle repair and growth. Protein needs depend on body size, activity level, training goals, and overall diet.",
  },
];

const seedKnowledge = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URL
    );

    console.log("MongoDB connected");

    await KnowledgeChunk.deleteMany({});

    for (const item of knowledge) {
      console.log(
        `Creating embedding for: ${item.title}`
      );

      const embedding =
        await createEmbedding(
          item.content
        );

      await KnowledgeChunk.create({
        ...item,
        embedding,
      });
    }

    console.log(
      "Knowledge base created successfully"
    );

    process.exit(0);
  } catch (error) {
    console.error(
      "Knowledge ingestion failed:",
      error.message
    );

    process.exit(1);
  }
};

seedKnowledge();