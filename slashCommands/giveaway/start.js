const ms = require('ms');
const { Client, Interaction, MessageEmbed } = require('discord.js');
const config = require('./../../config.json')

module.exports = {
    name: 'start',
    description: '🎉 Wystartuj giveaway',
    permission: "965716603440357497",

    options: [
        {
            name: 'czas',
            description: 'Czas trwania konkursu.',
            type: 'STRING',
            required: true
        },
        {
            name: 'wygrani',
            description: 'Ilość wygranych',
            type: 'INTEGER',
            required: true
        },
        {
            name: 'nagroda',
            description: 'Co można wygrać w konkursie',
            type: 'STRING',
            required: true
        },
        {
            name: 'kanal',
            description: `Wybierz na jakim kanale pojawi się konkurs!`,
            type: `CHANNEL`,
            required: true
        }
    ],

    /**
     * 
     * @param {Client} client 
     * @param {Interaction} interaction 
     * 
     */

    execute: async(client, interaction) => {

        
        const duration = interaction.options.getString('czas');
        const winnerCount = interaction.options.getInteger('wygrani');
        const prize = interaction.options.getString('nagroda');
        const channel = interaction.options.getChannel('kanal')

        if(isNaN(ms(duration))) {
            return interaction.reply({
                content: `Musisz podać prawidłowy czas trwania!\nPrzykład: \`15s, 1m, 1h\``,
                ephemeral: true
            });
        };

        if(winnerCount < 1) {
            return interaction.reply({
                content: `Ilość zwyciężców nie może być mniejsza od 1`,
                ephemeral: true
            })
        }

        if(!channel.isText()) {
            return interaction.reply({
                content: `Wybrany kanał musi być kanałem tekstowym!`,
                ephemeral: true
            })
        }

        client.giveawaysManager.start(channel, {
            duration: ms(duration),
            hostedBy: `${interaction.member.user}`,
            winnerCount,
            thumbnail: `${client.user.displayAvatarURL({ size: 1024 })}`,
            prize,
            messages: {
                giveaway: '**KONKURS WYSTARTOWAŁ! 🎉**',
                giveawayEnded: '**KONKURS ZAKOŃCZONY 🎉**',
                drawing: '> Odliczanie: {timestamp} ',
                inviteToParticipate: '> Zareaguj 🎉, aby wziąć udział w tym konkursie!\n> ⠀',
                winMessage: `Gratulacje, {winners}! Wygrałeś **{this.prize}**!\nOdbierz nagrodę pisząc do osoby, która stworzyła konkurs!`,
                embedFooter: '{this.winnerCount} prezent(ów)',
                noWinner: '> Konkurs odwołany z powodu zbyt małej ilości uczestników.',
                hostedBy: '> Stworzone przez: {this.hostedBy}\n> Nagroda: **{this.prize}**\n ⠀',
                winners: '> Zwycięzcy(a):',
                endedAt: 'Koniec',
            }
        });


        await interaction.reply({ content: `Konkurs został stworzony na kanale ${channel}`})


    }
}