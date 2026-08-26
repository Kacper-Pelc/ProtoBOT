const config = require('./../../config.json');
const { MessageEmbed, MessageActionRow, MessageButton } = require('discord.js');

module.exports = {
    name: 'interactionCreate',
    execute: async (interaction, client) => {
        if (interaction.isCommand()) {
            const command = client.slashCommands.get(interaction.commandName);

            if (!command) {
                return interaction.reply({ content: "Wystąpił nieznany błąd (brak komendy w pamięci).", ephemeral: true });
            }

            if (command.permission) {
                const permissionEmbed = new MessageEmbed()
                    .setColor(config.color.error)
                    .setAuthor({ name: `Znaleziono błąd!`, iconURL: `https://cdn.discordapp.com/emojis/945333974715224065.webp?size=96&quality=lossless` })
                    .setFields(
                        { name: `Informacja:`, value: `${interaction.user} Nie posiadasz wymaganej permisji lub roli.\nSkontaktuj się z administracją.` },
                        { name: `Wymagana rola lub permisja:`, value: `\`\`\`${command.permission}\`\`\`` }
                    )
                    .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL() })
                    .setTimestamp();

                if (!isNaN(command.permission)) {
                    if (!interaction.member.roles.cache.has(command.permission)) {
                        return interaction.reply({ embeds: [permissionEmbed], ephemeral: true });
                    }
                } else {
                    if (!interaction.member.permissions.has(command.permission)) {
                        return interaction.reply({ embeds: [permissionEmbed], ephemeral: true });
                    }
                }
            }

            try {
                await command.execute(client, interaction);
            } catch (err) {
                console.error(err);
                await interaction.reply({ content: "Błąd podczas wykonywania komendy.", ephemeral: true });
            }
        }

        if (interaction.isButton()) {
            if (interaction.customId === 'REGULAMIN') {
                const embedReg = new MessageEmbed()
                    .setColor(config.color.deafult)
                    .setDescription(`${interaction.member} Przenoszę do regulaminu!`);
                return interaction.reply({ embeds: [embedReg], ephemeral: true });
            }

            if (interaction.customId === 'WERYFIKACJA') {
                await interaction.member.roles.add('1475833998012846272');
                const embedWeryfikacja = new MessageEmbed()
                    .setColor(config.color.deafult)
                    .setDescription(`${interaction.member} Zostałeś pomyślnie zweryfikowany!`);
                return interaction.reply({ embeds: [embedWeryfikacja], ephemeral: true });
            }

            if (interaction.customId === 'NIEOBECNOŚĆ') {
                let nick = interaction.user.username.toLowerCase();
                const channelExist = interaction.guild.channels.cache.find(c => c.name === `nb-${nick}`);
                if (channelExist) return interaction.reply({ content: `Masz już kanał: ${channelExist}`, ephemeral: true });

                let ticketChannel = await interaction.guild.channels.create(`nb-${nick}`, {
                    type: 'GUILD_TEXT',
                    parent: config.options.parentId_2,
                    permissionOverwrites: [
                        { id: interaction.guild.id, deny: ['VIEW_CHANNEL'] },
                        { id: interaction.user.id, allow: ['VIEW_CHANNEL', 'SEND_MESSAGES'] }
                    ]
                });

                await interaction.reply({ content: `Stworzono kanał: ${ticketChannel}`, ephemeral: true });
                return ticketChannel.send({ content: `Witaj ${interaction.user}! Opisz powód nieobecności.` });
            }

            if (interaction.customId === 'ZAMKNIJ') {
                await interaction.reply({ content: "Zamykanie kanału za 5 sekund..." });
                setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
            }
        }
    }
};