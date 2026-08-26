const { MessageEmbed, Message, Client, MessageAttachment, MessageActionRow, MessageButton } = require('discord.js');
const config = require('../../config.json');
module.exports = {
    name: "clear",
    permission: "1478453842260656262",
    /**
     * 
     * @param {Client} client 
     * @param {Message} message 
     * @param {String[]} args 
     */
    execute: async(client, message, args) => {

            const embedPoprawne = new MessageEmbed()
                .setColor(config.color.error)
                .setDescription(`${message.author} Komenda została użyta niepoprawnie.\nPoprawne użycie to: \`!clear (ilość)\``)

            const embedPoprawne1 = new MessageEmbed()
                .setColor(config.color.error)
                .setDescription(`${message.author} Komenda została użyta niepoprawnie.\nIlość musi być większa od 1 i mniejsza od 100`)
        

            const count = args[0]
            if(!count) return message.reply({ embeds: [embedPoprawne]})

            if(isNaN(count)) return message.reply({ embeds: [embedPoprawne]})
            if(count <= 1) return message.reply({ embeds: [embedPoprawne1]})
            if(count >= 100) return message.reply({ embeds: [embedPoprawne1]})

            message.channel.bulkDelete(count)
            const embed = new MessageEmbed()
                .setColor(config.color.deafult)
                .setTitle(`Pomyślnie usunięto!`)
                .setFields(
                    { name: `Informacja:`, value: `Wiadomości zostały pomyślnie usunięte przez ${message.author}  `},
                    { name: `Ilość usuniętych wiadomości`, value: `\`\`\`${count}\`\`\``}
                )
                .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL() })
                .setTimestamp()
            message.channel.send({ embeds: [ embed ]})


    }
}

