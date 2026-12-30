import mongoose from "mongoose";
import dotenv from "dotenv";

import { retrieveRelevantKnowledge } from "../services/rag/retriever.js";

dotenv.config();

const testRetriever = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL);

    console.log("MongoDB connected");

    const query = "How can I gradually improve my strength?";

    console.log("\nQuestion:");
    console.log(query);

    const results = await retrieveRelevantKnowledge(query, 3);

    console.log("\nRetrieved Knowledge:");

    results.forEach((item, index) => {
      console.log(`\n${index + 1}. ${item.title}`);
      console.log(`Score: ${item.score}`);
      console.log(item.content);
    });

    await mongoose.disconnect();
  } catch (error) {
    console.error("Retriever test failed:", error.message);
    process.exit(1);
  }
};

testRetriever();