const { Client, Intents, MessageActionRow, MessageButton } = require('discord.js');
const mysql = require('mysql2');
const config = require('../../config.json');
const db = mysql.createPool({
    host: "127.0.0.1",
    user: "root",
    password: "",
    database: "protobot",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const client = new Client({ intents: [Intents.FLAGS.GUILDS, Intents.FLAGS.GUILD_MESSAGES, Intents.FLAGS.GUILD_MEMBERS] });

const roles = {
    "chlopak": "1346045293153489047",
    "dziewczyna": "1346045294764232766",
    "neutralny": "1345778148691677244"
};

const ages = {
    "21+": "1345778150419730493",
    "18-20": "1345778151229227069",
    "15-17": "1345778151422427299",
    "12-14": "1345778152022212708",
    "-12": "1345778153209204766"
};

module.exports = {
    name: "role",
    permission: "1345778138592051211",
    execute: async (client, message, args) => {
        if (!message.member.permissions.has("1345778138592051211")) {
            return message.reply("Nie masz uprawnień do użycia tej komendy.");
        }

        const row1 = new MessageActionRow().addComponents(
            new MessageButton().setCustomId("chlopak").setLabel("Chłopak").setStyle("PRIMARY"),
            new MessageButton().setCustomId("dziewczyna").setLabel("Dziewczyna").setStyle("PRIMARY"),
            new MessageButton().setCustomId("neutralny").setLabel("Neutralny").setStyle("PRIMARY")
        );

        const row2 = new MessageActionRow().addComponents(
            new MessageButton().setCustomId("21+").setLabel("21+").setStyle("SUCCESS"),
            new MessageButton().setCustomId("18-20").setLabel("18-20").setStyle("SUCCESS"),
            new MessageButton().setCustomId("15-17").setLabel("15-17").setStyle("SUCCESS"),
            new MessageButton().setCustomId("12-14").setLabel("12-14").setStyle("SUCCESS"),
            new MessageButton().setCustomId("-12").setLabel("-12").setStyle("SUCCESS")
        );

        await message.channel.send({ content: "Wybierz swoją rolę:", components: [row1] });
        await message.channel.send({ content: "Wybierz swój wiek:", components: [row2] });
    }
};

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton()) return;
    const roleId = roles[interaction.customId] || ages[interaction.customId];
    if (!roleId) return;

    const member = interaction.member;
    const role = interaction.guild.roles.cache.get(roleId);

    if (!role) {
        return interaction.reply({ content: "Nie znaleziono roli.", ephemeral: true });
    }

    await member.roles.add(role);
    interaction.reply({ content: `Dodano ci rolę ${role.name}!`, ephemeral: true });

    db.query("INSERT INTO user_roles (username, role) VALUES (?, ?) ON DUPLICATE KEY UPDATE role = ?", 
        [member.user.tag, role.name, role.name], 
        (err) => {
            if (err) console.error(err);
        }
    );
});

client.login(config.token);
