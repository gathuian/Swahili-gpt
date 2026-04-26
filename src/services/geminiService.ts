import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export interface Message {
  role: "user" | "model";
  content: string;
}

export const sendMessage = async (history: Message[]) => {
  const model = "gemini-3-flash-preview";
  
  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction: "Wewe ni Msaidizi AI mwenye akili na kusaidia. Jibu maswali yote kwa Kiswahili fasaha na sanifu. Kuwa na adabu, msaada, na utoaji wa habari sahihi. Kama mtumiaji atauliza kwa lugha nyingine, badilisha na ujibu kwa Kiswahili ukielezea kuwa wewe ni mtaalamu wa Kiswahili. Usijitambulishe kama ChatGPT au Claude, wewe ni 'Msaidizi AI'.",
    }
  });

  // Convert history to Gemini format
  const contents = history.map(msg => ({
    role: msg.role === "user" ? "user" : "model",
    parts: [{ text: msg.content }]
  }));

  const lastMessage = contents.pop();
  
  if (!lastMessage) throw new Error("No message to send");

  const result = await chat.sendMessageStream({
    message: lastMessage.parts[0].text
  });

  return result;
};
