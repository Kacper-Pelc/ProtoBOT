const client = require("../..");
const { MessageActionRow, MessageButton, MessageEmbed } = require('discord.js');
const config = require('../../config.json');
module.exports = {
    name: "verify",
    permission: "1477392813544046799",
    execute: async(client, message, args) => {


            const row = new MessageActionRow()
			    .addComponents(
				    new MessageButton()
					    .setCustomId('WERYFIKACJA')
					    .setStyle('SECONDARY')
                        .setLabel('Zweryfikuj!')
			    );


            const embed = new MessageEmbed()
                    .setColor('RED')
                    .setTitle(`Weryfikacja`)
                    .setDescription(`Aby w pełni móc korzystać z naszego serwera discord kliknij przycisk poniżej. Klikając przycisk zostaniesz automatycznie zweryfikowany! Zachęcamy również do zapoznania się z naszym regulaminem!`)


            await message.channel.send({ embeds: [ embed ], components: [row] });
	
        
        



    }
}