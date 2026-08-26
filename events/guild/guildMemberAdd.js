const config = require(`../../config.json`);
const { MessageEmbed } = require("discord.js");

module.exports = {
    name: 'guildMemberAdd',
    once: false,
    async execute(member, client) {
        const guild = member.guild;

        const embedLobby = new MessageEmbed()
            .setColor(config.color.deafult || "#5865F2")
            .setTitle(`Witaj ${member.user.username}! 👋`)
            .setDescription(`Mam nadzieję, że zostaniesz z nami na dłużej!\nJesteś **${guild.memberCount}** członkiem naszego serwera.`)
            .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL() })
            .setTimestamp()
            .setThumbnail(member.user.displayAvatarURL({ size: 1024, dynamic: true }));

        const channel = guild.channels.cache.get('1421558164532494562');
        
        if (channel) {
            channel.send({ embeds: [embedLobby] }).catch(err => console.error("Błąd wysyłania powitania:", err));
        } else {
            console.log(`[BŁĄD] Nie znaleziono kanału powitalnego o ID: 1421558164532494562`);
        }
    }
};