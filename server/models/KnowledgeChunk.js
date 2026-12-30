import mongoose from "mongoose";

const KnowledgeChunkSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      default: "general",
      trim: true,
    },

    source: {
      type: String,
      default: "FitTrack Knowledge Base",
    },

    embedding: {
      type: [Number],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "KnowledgeChunk",
  KnowledgeChunkSchema
);