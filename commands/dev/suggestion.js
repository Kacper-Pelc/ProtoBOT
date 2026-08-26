const { MessageActionRow, MessageButton, MessageEmbed } = require('discord.js');

module.exports = (client) => {
    client.on('messageCreate', async (message) => {
        if (message.author.bot) return;

        const suggestionChannelId = "1348725531205435484"; 

        if (message.channel.id === suggestionChannelId) {
            console.log(`📌 Nowa sugestia od ${message.author.tag}: ${message.content}`);

            const suggestionText = message.content;

            const embed = new MessageEmbed()
                .setColor("#0099ff")
                .setTitle("💡 Nowa sugestia!")
                .setDescription(suggestionText)
                .setFooter(`Dodane przez: ${message.author.tag}`, message.author.displayAvatarURL())
                .setTimestamp();

            const row = new MessageActionRow()
                .addComponents(
                    new MessageButton()
                        .setCustomId('suggestion_yes')
                        .setLabel('✅ Tak')
                        .setStyle('SUCCESS'),
                    new MessageButton()
                        .setCustomId('suggestion_no')
                        .setLabel('❌ Nie')
                        .setStyle('DANGER')
                );

            try {
                await message.delete();
            } catch (error) {
                console.warn("⚠️ Bot nie mógł usunąć wiadomości. Sprawdź uprawnienia.");
            }

            const sentMessage = await message.channel.send({ embeds: [embed], components: [row] });

            console.log(`✅ Sugestia wysłana: ${sentMessage.id}`);
        }
    });

    client.on('interactionCreate', async (interaction) => {
        if (!interaction.isButton()) return;

        if (interaction.customId === 'suggestion_yes' || interaction.customId === 'suggestion_no') {
            const emoji = interaction.customId === 'suggestion_yes' ? '✅' : '❌';

            try {
                await interaction.message.react(emoji);
            } catch (error) {
                console.warn("⚠️ Bot nie mógł dodać reakcji.");
            }

            await interaction.reply({ content: `✅ Zagłosowałeś: ${emoji}`, ephemeral: true });
        }
    });
};
