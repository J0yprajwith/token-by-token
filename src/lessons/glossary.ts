/**
 * Plain-English definitions shown when a learner taps or hovers a [[term]] in lesson text.
 *
 * In lesson text, write [[word]] to link a word to the glossary entry with the same key
 * (lower-case, spaces → hyphens), or [[shown text|key]] to link it to a different key.
 * A missing key fails the build, so typos can't ship.
 */
export interface GlossaryEntry {
  term: string;
  def: string;
}

export const glossary: Record<string, GlossaryEntry> = {
  llm: {
    term: "LLM (Large Language Model)",
    def: "A computer program trained on huge amounts of text so it can write text. ChatGPT, Claude and Gemini are apps built on LLMs.",
  },
  model: {
    term: "Model",
    def: "The trained program itself: a very large set of numbers that turn an input into an output. 'The model' usually means the LLM.",
  },
  training: {
    term: "Training",
    def: "The one-time (and very expensive) process where a model reads enormous amounts of text and slowly adjusts its numbers to get better at guessing the next word.",
  },
  prompt: {
    term: "Prompt",
    def: "The text you send to a model: your question plus any instructions or extra information.",
  },
  token: {
    term: "Token",
    def: "A small piece of text, often a whole word, part of a word, or a punctuation mark. Models read and write in tokens, not letters.",
  },
  tokenizer: {
    term: "Tokenizer",
    def: "A small program that cuts text into tokens and turns each one into a number (and back again). It runs before and after the model.",
  },
  vocabulary: {
    term: "Vocabulary",
    def: "The fixed list of every token a model knows, each with its own ID number.",
  },
  "context-window": {
    term: "Context window",
    def: "The maximum number of tokens a model can look at in one go, covering your prompt plus its answer. Anything beyond it is cut off.",
  },
  context: {
    term: "Context",
    def: "Everything the model can see right now: the instructions, the conversation so far, and any documents included. It has no other memory.",
  },
  vector: {
    term: "Vector",
    def: "Just a list of numbers, like [0.12, -0.48, 0.03]. Computers use lists like this to describe things they can then compare with math.",
  },
  probability: {
    term: "Probability",
    def: "How likely something is, from 0 (never) to 1 (certain). 0.92 means a 92% chance.",
  },
  "forward-pass": {
    term: "Forward pass",
    def: "One run of the model: the input goes in, the math runs once, and scores for the next token come out.",
  },
  softmax: {
    term: "Softmax",
    def: "A math step that turns a list of raw scores into probabilities that are all positive and add up to 100%.",
  },
  sampling: {
    term: "Sampling",
    def: "Choosing the next token at random, but weighted by the probabilities, so likely tokens get picked more often.",
  },
  temperature: {
    term: "Temperature",
    def: "A setting that controls randomness. Low (near 0) = predictable, picks the top choice. High = more creative but more mistakes.",
  },
  "top-p": {
    term: "top_p",
    def: "A setting that throws away the unlikely tokens before picking, keeping only the smallest group that covers p (e.g. 90%) of the probability.",
  },
  eos: {
    term: "End-of-sequence token",
    def: "A special 'I'm done' token. When the model produces it, generation stops.",
  },
  "max-tokens": {
    term: "max_tokens",
    def: "A limit you set on how many tokens the model may write in its answer.",
  },
  hallucination: {
    term: "Hallucination",
    def: "When a model states something false with full confidence. It happens because it produces likely-sounding text, not checked facts.",
  },
  embedding: {
    term: "Embedding",
    def: "A vector that represents the meaning of a piece of text. Texts with similar meaning get similar vectors.",
  },
  "embedding-model": {
    term: "Embedding model",
    def: "A model whose only job is to turn text into an embedding (a list of numbers describing its meaning). It doesn't write text.",
  },
  "cosine-similarity": {
    term: "Cosine similarity",
    def: "A score for how similar two vectors are, based on the direction they point. 1 = same meaning, near 0 = unrelated.",
  },
  "semantic-search": {
    term: "Semantic search",
    def: "Searching by meaning instead of exact words, so 'puppy' can find a document about 'dogs'.",
  },
  rag: {
    term: "RAG (Retrieval-Augmented Generation)",
    def: "A pattern where your app first finds relevant passages from your own documents, then gives them to the model so it answers from real facts.",
  },
  chunk: {
    term: "Chunk",
    def: "A short passage (a few paragraphs) cut from a longer document, so search can return just the relevant part.",
  },
  "vector-database": {
    term: "Vector database",
    def: "A database that stores vectors and can quickly find the ones most similar to a given vector.",
  },
  "top-k": {
    term: "Top-k",
    def: "The k best results. 'Top-2' means the 2 most similar chunks.",
  },
  metadata: {
    term: "Metadata",
    def: "Extra facts stored alongside data, like the source file, page number or date, used for filtering and citing.",
  },
  "hybrid-search": {
    term: "Hybrid search",
    def: "Combining classic keyword search with vector (meaning) search, so you catch both exact names and similar ideas.",
  },
  reranking: {
    term: "Reranking",
    def: "A second, more careful pass that re-orders the top search results so the best ones come first.",
  },
  api: {
    term: "API",
    def: "A way for one program to ask another program for data or to do something, over the internet. Like a menu that code can order from.",
  },
  json: {
    term: "JSON",
    def: "A simple text format for structured data, e.g. {\"city\": \"Hyderabad\"}. Almost every API speaks it.",
  },
  "json-schema": {
    term: "JSON Schema",
    def: "A description of what a piece of JSON must look like: which fields exist and what type each one is.",
  },
  "tool-calling": {
    term: "Tool calling",
    def: "A feature where the model, instead of answering, asks your code to run a function (a 'tool') and send back the result.",
  },
  "tool-call": {
    term: "Tool call",
    def: "The model's request to run a tool: the tool's name plus the inputs to use, written as JSON. Your code decides whether to run it.",
  },
  agent: {
    term: "Agent",
    def: "An app that lets the model call tools in a loop, choosing each next step itself, until the task is done.",
  },
  validate: {
    term: "Validate",
    def: "Check that input is the right shape and safe before using it, e.g. that 'city' really is a short piece of text.",
  },
  "knowledge-cutoff": {
    term: "Knowledge cutoff",
    def: "The date the model's training data ends. It doesn't know about events after it unless your app provides them.",
  },
};

export function glossaryKey(raw: string) {
  return raw.trim().toLowerCase().replace(/\s+/g, "-");
}

export function lookup(key: string): GlossaryEntry {
  const entry = glossary[key];
  if (!entry) throw new Error(`Glossary: no entry for "${key}". Add it to src/lessons/glossary.ts.`);
  return entry;
}
