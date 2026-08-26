const { MessageActionRow, MessageButton, MessageEmbed } = require('discord.js');
const config = require('../../config.json');

module.exports = {
    name: "zgoda",
    description: "Wysyła regulamin serwera z przyciskiem akceptacji",
    type: 'CHAT_INPUT', 
    permission: "1478453028574199968", 

    execute: async (client, interaction) => { 
        const row = new MessageActionRow()
            .addComponents(
                new MessageButton()
                    .setURL('https://pcinnorg-my.sharepoint.com/personal/k_moczarny_pcinn_org/_layouts/15/onedrive.aspx?id=%2Fpersonal%2Fk_moczarny_pcinn_org%2FDocuments%2FRegulamin%20Mielec%20HackCarpathia%202026_19%2E02%2E26%2Epdf&parent=%2Fpersonal%2Fk_moczarny_pcinn_org%2FDocuments&ga=1')
                    .setStyle('LINK')
                    .setLabel('✅ Regulamin'),

                new MessageButton()
                    .setURL('https://pcinnorg-my.sharepoint.com/:b:/g/personal/k_moczarny_pcinn_org/IQBG-uno2GxGT4LRJZpyiLwPAQqALZ3WsNm8oK6dFp0qF4Y?e=yC0cba')
                    .setStyle('LINK')
                    .setLabel('✅ Zgoda dla niepełnoletnich')
            );

            


            
        const embed = new MessageEmbed()
            .setColor('RED')
            .setTitle(`📜 HackCarpathia Mielec 2026`)
            .setDescription(`🔹 Klikając w pierwszy przycisk otworzy się regulamin! \n\n 🔹 Klikając w drugi przycisk otworzy się zgoda dla niepełnoletnich!`);

        await interaction.channel.send({ embeds: [embed], components: [row] });
    }
}