const client = require("../..");
const { MessageActionRow, MessageButton, MessageEmbed } = require('discord.js');
const config = require('../../config.json');

module.exports = {
    name: "ticket",
    permission: "1477398376319549491",
    execute: async (client, message, args) => {

        const row = new MessageActionRow()
            .addComponents(
                new MessageButton()
                    .setCustomId('ticket')
                    .setStyle('PRIMARY')
                    .setLabel('🎫 Otwórz Ticket')
            );

        const embed = new MessageEmbed()
            .setColor(config.color.deafult)
            .setTitle(`🎟️ System Ticketów`)
            .setDescription(`Kliknij przycisk poniżej, aby utworzyć ticket w celu zadania pytania botowi`);

        await message.channel.send({ embeds: [embed], components: [row] });
    }
};