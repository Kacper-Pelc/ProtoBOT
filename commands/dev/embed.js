const { MessageEmbed, MessageActionRow, MessageButton } = require('discord.js');

module.exports = {
    name: "embed",
    permission: "1478454469288263782",
    execute: async (client, message, args) => {
        if (!args.length) return message.reply("Użycie: !embed #kanal - ustawianie kanału \n\n tytuł - ustawianie tytułu ogłoszenia \n\n | treść - ustawienie opisu \n\n && link - ustawienie przycisku z linkiem");

        const channelMention = message.mentions.channels.first();
        if (!channelMention) return message.reply("❌ Musisz oznaczyć kanał!");
        
        let fullContent = args.slice(1).join(" ");
        
        let link = "";
        if (fullContent.includes("&&")) {
            const parts = fullContent.split("&&");
            fullContent = parts[0].trim(); // Treść przed &&
            link = parts[1].trim();        // Link pomiędzy &&
        }

        let title = "";
        let description = fullContent;

        if (fullContent.includes("|")) {
            const splitContent = fullContent.split("|");
            title = splitContent[0].trim();
            description = splitContent[1].trim();
        }

        const embed = new MessageEmbed()
            .setColor("RED")
            .setDescription(description || "Brak treści");
        
        if (title) embed.setTitle(title);

        const components = [];
        if (link) {
            try {
                if (!link.startsWith("http")) link = "https://" + link;

                const row = new MessageActionRow().addComponents(
                    new MessageButton()
                        .setStyle('LINK')
                        .setLabel('Otwórz link')
                        .setURL(link)
                );
                components.push(row);
            } catch (err) {
                return message.reply("❌ Podany link jest nieprawidłowy!");
            }
        }

        await channelMention.send({ embeds: [embed], components: components });
        message.reply("✅ Embed z przyciskiem został wysłany!");
    }
};