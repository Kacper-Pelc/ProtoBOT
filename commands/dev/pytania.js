const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const config = require('../../config.json');

module.exports = {
    name: 'pytania',
    description: 'Pokazuje listę pytań do wyboru',
    permission: null,
    async execute(client, message, args) {
        const embed = new EmbedBuilder()
            .setTitle('Lista pytań')
            .setDescription('Wybierz pytanie z listy poniżej:')
            .setColor(config.color.deafult);

        const row = new ActionRowBuilder()
            .addComponents(
                new StringSelectMenuBuilder()
                    .setCustomId('wybor_pytania')
                    .setPlaceholder('Kliknij, aby wybrać pytanie')
                    .addOptions([
                        { label: 'Pytanie 1', value: 'pytanie_1' },
                        { label: 'Pytanie 2', value: 'pytanie_2' },
                        { label: 'Pytanie 3', value: 'pytanie_3' },
                    ])
            );

        await message.channel.send({ embeds: [embed], components: [row] });
    }
};
