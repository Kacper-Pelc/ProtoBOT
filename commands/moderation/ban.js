const { MessageEmbed, Message, Client, MessageAttachment, MessageActionRow, MessageButton } = require('discord.js');
const config = require('../../config.json');
module.exports = {
    name: "ban",
    permission: "965716603440357497",
    /**
     * 
     * @param {Client} client 
     * @param {Message} message 
     * @param {String[]} args 
     */
    execute: async(client, message, args) => {
        
            const embedPoprawne = new MessageEmbed()
                .setColor(config.color.error)
                .setDescription(`${message.author} Komenda została użyta niepoprawnie.\nPoprawne użycie to \`!ban (@osoba) (powód)\``)

            const member = message.mentions.members.first()
            if(!member) return message.reply({ embeds: [embedPoprawne]})
            const powod = args.slice(1).join(' ');
            if(!powod) return message.reply({ embeds: [embedPoprawne]})

            if(member.user.id === message.guild.ownerId) return message.reply(`${message.author} Nie możesz zbanować właściela serwera.`)
            if(message.member.roles.highest.position <= member.roles.highest.position) return message.reply(`Nie możesz zbanować osoby, która ma wyższą role od Ciebie, lub taką samą.`)
            if(!member.bannable) return message.reply(`Niestety bot nie może zbanować tej osoby.`)
            if(member.user.id === client.user.id) return message.reply({ content: `Nie możesz zbanować mnie.`}) 

            const embed = new MessageEmbed()
                .setColor(config.color.deafult)
                .setTitle(`Pomyślnie zbanowano!`)
                .setFields(
                    { name: `Informacja:`, value: `Użytkownik ${member.user} został zbanowany przez ${message.author}.`},
                    { name: `Powód`, value: `\`\`\`${powod}\`\`\``}
                )
                .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL() })
                .setTimestamp()
            message.reply({ embeds: [embed]})
            member.ban({ reason: `${powod} przez ${message.author.tag}`, days: `7`})


    }
}

