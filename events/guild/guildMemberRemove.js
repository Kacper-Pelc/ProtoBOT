const config = require(`../../config.json`);
const { MessageEmbed } = require("discord.js");

module.exports = {
    name: 'guildMemberRemove',
    once: false,
    async execute(member, client) {
        const guild = member.guild;

        const embedLobby = new MessageEmbed()
            .setColor(config.color.deafult || "#5865F2")
            .setTitle(`Żegnaj ${member.user.username}! 👋`)
            .setDescription(`Mam nadzieję, że kiedyś do nas wrócisz i zostaniesz na dłużej!\nNasz serwer liczy teraz **${guild.memberCount}** członków.`)
            .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL() })
            .setTimestamp();

        const channel = guild.channels.cache.get('1421558164532494562');

        if (channel) {
            channel.send({ embeds: [embedLobby] }).catch(err => console.error("Błąd wysyłania pożegnania:", err));
        } else {
            console.log(`[BŁĄD] Nie znaleziono kanału pożegnalnego o ID: 1421558164532494562`);
        }
    }
};