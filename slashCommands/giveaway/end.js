const ms = require('ms');
const { Client, Interaction, MessageEmbed } = require('discord.js');
const { GiveawaysManager } = require('discord-giveaways');
const config = require('./../../config.json')

module.exports = {
    name: 'end',
    description: '🎉 Zakończ konkurs',
    permission: "965716603440357497",

    options: [
        {
            name: 'wiadomosc',
            description: 'Wpisz ID wiadomości konkursu.',
            type: 'STRING',
            required: true
        },
    ],

    /**
     * 
     * @param {Client} client 
     * @param {Interaction} interaction 
     * 
     */

    execute: async(client, interaction) => {


        const query = interaction.options.getString('wiadomosc');

        
        const giveaway =
            
            client.giveawaysManager.giveaways.find((g) => g.prize === query && g.guildId === interaction.guild.id) ||
            client.giveawaysManager.giveaways.find((g) => g.messageId === query && g.guildId === interaction.guild.id);

        
        if (!giveaway) {
            return interaction.reply({
                content: 'Nie znaleziono żadnego konkursu o podanym identyfikatorze wiadomości: `' + query + '`.',
                ephemeral: true
            });
        }

        if (giveaway.ended) {
            return interaction.reply({
                content: 'Konkurs jest już zakończony!',
                ephemeral: true
            });
        }

        
        client.giveawaysManager.end(giveaway.messageId)
           
            .then(() => {
                
                interaction.reply(`Sukces! Pomyślnie zakończono konkurs.`);
            })
            .catch((e) => {
                interaction.reply({
                    content: e,
                    ephemeral: true
                });
            });

    }
}