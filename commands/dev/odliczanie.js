const { MessageEmbed } = require('discord.js');
const mysql = require('mysql2');

module.exports = {
    name: "odliczanie",
    permission: "1345778138592051211",
    execute: async (client, message, args) => {
        if (args.length < 3) return message.reply("Użycie: `!odliczanie #kanal (data YYYY-MM-DD) (godzina HH:MM) (tytuł |) opis`");

        const channelMention = message.mentions.channels.first();
        if (!channelMention) return message.reply("Musisz oznaczyć kanał!");
        
        args.shift(); 
        const date = args.shift();
        const time = args.shift();
        const countdownTime = new Date(`${date}T${time}:00Z`).getTime();
        
        let content = args.join(" ");
        let title = "";
        let description = content;
        if (content.includes("|")) {
            [title, description] = content.split("|").map(e => e.trim());
        }
        
        db.query("INSERT INTO countdowns (channel_id, time, title, description) VALUES (?, ?, ?, ?)",
            [channelMention.id, countdownTime, title, description]);

        const updateCountdown = async () => {
            const now = Date.now();
            const timeLeft = countdownTime - now;
            if (timeLeft <= 0) {
                return channelMention.send({ embeds: [new MessageEmbed().setColor("RED").setTitle("⏳ Odliczanie zakończone!").setDescription(description)] });
            }

            const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
            const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
            
            const embed = new MessageEmbed()
                .setColor("GREEN")
                .setDescription(`🕒 Pozostało: **${days}d ${hours}h ${minutes}m ${seconds}s**\n\n${description}`);
            
            if (title) embed.setTitle(title);

            const countdownMessage = await channelMention.send({ embeds: [embed] });
            
            const interval = setInterval(async () => {
                const now = Date.now();
                const timeLeft = countdownTime - now;
                if (timeLeft <= 0) {
                    clearInterval(interval);
                    return countdownMessage.edit({ embeds: [new MessageEmbed().setColor("RED").setTitle("⏳ Odliczanie zakończone!").setDescription(description)] });
                }
                
                const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
                const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
                
                const updatedEmbed = new MessageEmbed()
                    .setColor("GREEN")
                    .setDescription(`🕒 Pozostało: **${days}d ${hours}h ${minutes}m ${seconds}s**\n\n${description}`);
                
                if (title) updatedEmbed.setTitle(title);
                await countdownMessage.edit({ embeds: [updatedEmbed] });
            }, 5000);
        };

        updateCountdown();
    }
};