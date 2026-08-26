const config = require(`../../config.json`);
const { MessageEmbed } = require("discord.js");

module.exports = {
    name: 'guildMemberUpdate',
    once: false,
    async execute(oldMember, newMember, client) {
        const guild = newMember.guild;
        
        const oldStatus = oldMember.premiumSince;
        const newStatus = newMember.premiumSince;

        if (!oldStatus && newStatus) {
            const channel = guild.channels.cache.get('965763586037260309');
            
            if (channel) {
                const embed = new MessageEmbed()
                    .setColor(config.color.deafult || "#5865F2")
                    .setTitle(`Nowe ulepszenie! 💎`)
                    .setDescription(`Użytkownik ${newMember.user} właśnie ulepszył nasz serwer, dziękujemy!\nOd teraz mamy **${guild.premiumSubscriptionCount || 'więcej'}** ulepszeń!`)
                    .setFooter({ text: guild.name, iconURL: client.user.displayAvatarURL() })
                    .setTimestamp()
                    .setThumbnail('https://i.imgur.com/INRfLmg.gif');

                channel.send({ embeds: [embed] }).catch(err => console.error("Błąd wysyłania info o booście:", err));
            } else {
                console.log(`[BŁĄD] Nie znaleziono kanału dla boostów o ID: 965763586037260309`);
            }
        }
    }
};