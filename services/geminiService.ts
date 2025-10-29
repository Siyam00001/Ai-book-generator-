import { GoogleGenAI } from "@google/genai";
import type { Book, Chapter } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = "gemini-2.5-pro";

/**
 * Generates a detailed, multi-chapter outline for a book.
 */
export const generateOutline = async (
  bookName: string,
  simpleOutline: string,
  genre: string
): Promise<Chapter[]> => {
  try {
    const prompt = `You are a master storyteller and plot developer. Based on the following user-provided details, create a detailed plot outline for a five-chapter book.

Book Title: "${bookName}"
Genre: "${genre}"
Simple Outline: "${simpleOutline}"

Your output must be structured exactly like this, with no extra commentary before or after. Each chapter section must start with '###'.

### CHAPTER 1: [A concise and engaging title for Chapter 1] ###
[A detailed, paragraph-long outline for the first chapter, describing the key events, character introductions, and plot progression.]

### CHAPTER 2: [A concise and engaging title for Chapter 2] ###
[A detailed, paragraph-long outline for the second chapter, building on the events of the first.]

### CHAPTER 3: [A concise and engaging title for Chapter 3] ###
[Outline for the third chapter...]

### CHAPTER 4: [A concise and engaging title for Chapter 4] ###
[Outline for the fourth chapter...]

### CHAPTER 5: [A concise and engaging title for Chapter 5] ###
[Outline for the fifth chapter, leading to a satisfying conclusion or cliffhanger.]`;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    const responseText = response.text;

    // Parse the generated outline
    const chapters: Chapter[] = [];
    const chapterSections = responseText.split('### CHAPTER').slice(1);

    for (const section of chapterSections) {
      const match = section.match(/^\s*\d+:\s*(.*?)\s*###\s*([\s\S]*)/);
      if (match) {
        const title = match[1].trim();
        const outline = match[2].trim();
        if (title && outline) {
          chapters.push({
            title: `Chapter ${chapters.length + 1}: ${title}`,
            outline
          });
        }
      }
    }
    
    return chapters;
  } catch (error) {
    console.error("Error generating outline:", error);
    throw new Error("Failed to generate the book outline. The AI may have returned an unexpected format.");
  }
};


/**
 * Generates the content for a single chapter based on its outline and the context of previous chapters.
 */
export const generateChapterContent = async (
  bookTitle: string,
  genre: string,
  chapterToGenerate: Chapter,
  previousChapters: Chapter[]
): Promise<string> => {
  try {
    let prompt;
    const isFirstChapter = previousChapters.length === 0;

    if (isFirstChapter) {
      prompt = `You are a world-class author writing in the ${genre} genre. Write the complete, unabridged text for the first chapter of the book titled "${bookTitle}". The chapter is titled "${chapterToGenerate.title}". This chapter should be substantial, aiming for the length of a 20-25 page chapter in a standard novel. Write in a compelling and immersive style.

Here is the detailed outline for this first chapter:
${chapterToGenerate.outline}

Begin writing the chapter text now, without any introductory phrases like "Here is Chapter 1".`;
    } else {
      const previousChapter = previousChapters[previousChapters.length - 1];
      prompt = `You are a world-class author continuing a story in the ${genre} genre. The book is titled "${bookTitle}".

You are tasked with writing the content for: ${chapterToGenerate.title}.
The outline for this chapter is:
"${chapterToGenerate.outline}"

To ensure continuity, here is the full text of the immediately preceding chapter (${previousChapter.title}):
---
${previousChapter.content}
---

To maintain plot consistency, here are the outlines for all previous chapters:
---
${previousChapters.map(pc => `${pc.title}\n${pc.outline}`).join('\n\n')}
---

Now, write the complete, unabridged text for ${chapterToGenerate.title}, picking up exactly where the previous chapter left off. The chapter should be substantial, aiming for the length of a 20-25 page chapter in a standard novel. Write in a compelling and immersive style.

Begin writing the chapter text now, without any introductory phrases.`;
    }

    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error(`Error generating content for ${chapterToGenerate.title}:`, error);
    throw new Error(`Failed to generate content for ${chapterToGenerate.title}. Please check the console for details.`);
  }
};
