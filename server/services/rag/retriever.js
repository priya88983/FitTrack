import KnowledgeChunk from "../../models/KnowledgeChunk.js";
import { createEmbedding } from "./embeddingService.js";

export const retrieveRelevantKnowledge = async (query, limit = 3) => {
  if (!query || !query.trim()) {
    return [];
  }

  const queryEmbedding = await createEmbedding(query);

  const results = await KnowledgeChunk.aggregate([
    {
      $vectorSearch: {
        index: "knowledge_vector_index",
        path: "embedding",
        queryVector: queryEmbedding,
        numCandidates: 20,
        limit,
      },
    },
    {
      $project: {
        _id: 0,
        title: 1,
        content: 1,
        category: 1,
        source: 1,
        score: {
          $meta: "vectorSearchScore",
        },
      },
    },
  ]);

  return results;
};