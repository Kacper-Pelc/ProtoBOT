const config = require(`../../config.json`);
const { MessageEmbed } = require("discord.js");

module.exports = {
    name: 'messageCreate',
    once: false,
    async execute(message, client) {
        if (!message.guild || message.author.bot) return;

        const inviteLinks = ["discord.gg", "discord.com/invite", "discordapp.com/invite", "discord.me"];
        if (inviteLinks.some(word => message.content.toLowerCase().includes(word))) {
            if (message.member.permissions.has('MANAGE_MESSAGES')) return;

            const embedLink = new MessageEmbed()
                .setColor(config.color.deafult || "#5865F2")
                .setDescription(`${message.author} Nie możesz wysyłać linków do innych serwerów Discord!`);

            message.channel.send({ embeds: [embedLink] });
            if (message.deletable) message.delete().catch(() => {});
            return;
        }

        if (!message.content.startsWith(config.prefix)) return;
        if (!message.member) message.member = await message.guild.members.fetch(message.author.id);

        const args = message.content.slice(config.prefix.length).trim().split(/ +/g);
        const cmdName = args.shift()?.toLowerCase();
        if (!cmdName) return;

        const command = client.commands.get(cmdName);
        if (!command) return;

        if (command.permission) {
            const permissionEmbed = new MessageEmbed()
                .setColor(config.color.error || "#ED4245")
                .setAuthor({ 
                    name: `Znaleziono błąd!`, 
                    iconURL: `https://cdn.discordapp.com/emojis/945333974715224065.webp?size=96&quality=lossless`
                })
                .addFields(
                    { name: `Informacja:`, value: `${message.member.user} Nie posiadasz wymaganej permisji lub roli do użycia tej komendy.` },
                    { name: `Wymagana rola lub permisja:`, value: `\`\`\`${command.permission}\`\`\`` }
                )
                .setFooter({ text: client.user.username, iconURL: client.user.displayAvatarURL() })
                .setTimestamp();

            if (command.permission === "dev") {
                if (!config["dev-list"].includes(message.author.id)) return message.reply({ embeds: [permissionEmbed] });
            } 
            else if (!isNaN(command.permission)) {
                if (!message.member.roles.cache.has(command.permission)) return message.reply({ embeds: [permissionEmbed] });
            } 
            else if (!message.member.permissions.has(command.permission)) {
                return message.reply({ embeds: [permissionEmbed] });
            }
        }

        try {
            await command.execute(client, message, args);
        } catch (err) {
            console.error(`Błąd w komendzie ${cmdName}:`, err);
            message.reply({ content: "Wystąpił błąd podczas wykonywania tej komendy." });
        }
    }
};