import { Client, GatewayIntentBits } from "discord.js";
import dotenv from "dotenv";
import OpenAi from "openai";

dotenv.config();

const openai = new OpenAi({
  apiKey: process.env.OPENAI_API_KEY,
});


const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

client.on("interactionCreate", async (interaction) => {
  // Make sure it's a slash command
  if (!interaction.isCommand()) return;	

  const { commandName, options } = interaction;

  if (commandName === "chat") {
    // Get the user's question
    const question = options.getString("question");

    // Send an initial reply (so Discord doesn’t timeout)
    await interaction.reply(`You asked: **${question}**`);

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a helpful assistant." },
          { role: "user", content: question },
        ],
      });

      const answer = completion.choices[0].message.content;

      await interaction.editReply(answer);
    } catch (error) {
      console.error(error);
      await interaction.editReply(
        "❌ Oops, something went wrong while talking to ChatGPT."
      );
    }

    // Later we’ll replace this with ChatGPT response
  }
});

client.login(process.env.DISCORD_TOKEN);
