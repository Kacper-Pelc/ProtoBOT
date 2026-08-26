const { MessageActionRow, MessageButton, MessageEmbed } = require('discord.js');
const config = require('../../config.json');

module.exports = {
    name: "strona",
    description: "Wysyła regulamin serwera z przyciskiem akceptacji",
    type: 'CHAT_INPUT', 
    permission: "1478453028574199968", 

    execute: async (client, interaction) => { 
        const row = new MessageActionRow()
            .addComponents(
                new MessageButton()
                    .setURL('https://hackmielec.pcinn.org/')
                    .setStyle('LINK')
                    .setLabel('✅ Klikając w przycisk otworzy się strona główna Hackatonu!')
            );

        const embed = new MessageEmbed()
            .setColor('RED')
            .setTitle(`📜 Strona główna serwera Discord – HackCarpathia Mielec 2026`)
            .setDescription(`🔹 Klikając w przycisk otworzy się strona główna Hackatonu!`);

        await interaction.channel.send({ embeds: [embed], components: [row] });
    }
}