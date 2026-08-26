const ms = require('ms');
const { Client, Interaction, MessageEmbed } = require('discord.js');
const { GiveawaysManager } = require('discord-giveaways');
const config = require('./../../config.json')

module.exports = {
    name: 'reroll',
    description: '🎉 Wyłoń nowych zwyciężców.',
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


        const messageId = interaction.options.getString('wiadomosc');

        const giveaway =
            client.giveawaysManager.giveaways.find((g) => g.prize === messageId && g.guildId === interaction.guild.id) ||
            client.giveawaysManager.giveaways.find((g) => g.messageId === messageId && g.guildId === interaction.guild.id);

        if (!giveaway) {
            return interaction.reply({
                content: `Nie znaleziono żadnego konkursu o podanym identyfikatorze wiadomości: \`${messageId}\``,
                ephemeral: true
            });
        }

        if (!giveaway.ended) {
            return interaction.reply({
                content: `Wskazany konkurs jeszcze się nie skończył!`,
                ephemeral: true
            });
        }


        await client.giveawaysManager.reroll(giveaway.messageId)
            .then(() => {
                
                interaction.reply(`Wylosowano ponownie zwyciężców z konkursu`);
            })
            .catch((e) => {
                console.log(e)
            });
        
        


    }
}