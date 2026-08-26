const DJS = require('discord.js');
const config = require('./config.json');
const crypto = require("crypto");
const mysql = require("mysql2");
const express = require('express');
const path = require('path');

const client = new DJS.Client({
    intents: [
        DJS.Intents.FLAGS.GUILDS,
        DJS.Intents.FLAGS.GUILD_MESSAGES,
        DJS.Intents.FLAGS.GUILD_MEMBERS,
        DJS.Intents.FLAGS.GUILD_MESSAGE_REACTIONS,
        DJS.Intents.FLAGS.GUILD_INTEGRATIONS
    ]
});

const db = mysql.createPool({
    host: "127.0.0.1",
    port: 3306,
    user: "root",
    password: "",
    database: "protobot",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const app = express();
const webPort = 8080;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/bot/check-status', (req, res) => {
    const isOnline = client && client.user && client.ws;
    res.json({
        status: isOnline ? "Online" : "Offline",
        ping: isOnline ? `${client.ws.ping}ms` : "---",
        username: isOnline ? client.user.username : "Nieznany"
    });
});

app.post('/bot/delete-team', async (req, res) => {
    const teamName = req.body.teamName;
    
    const guild = client.guilds.cache.find(g => g.roles.cache.some(r => r.name === teamName));

    if (!guild) {
        return res.status(404).json({ error: "Nie znaleziono serwera z taką drużyną." });
    }

    try {
        const teamRole = guild.roles.cache.find(r => r.name === teamName);
        if (teamRole) await teamRole.delete(`Panel WWW: Usunięcie drużyny ${teamName}`);

        const teamChannel = guild.channels.cache.find(c => 
            c.type === 'GUILD_TEXT' && 
            (c.name.includes(teamName.toLowerCase().replace(/\s+/g, '-')) || c.name.includes(teamName))
        );
        if (teamChannel) await teamChannel.delete(`Panel WWW: Usunięcie kanału`);

        db.query("DELETE FROM verifications WHERE druzyna = ?", [teamName], (err, result) => {
            if (err) return res.status(500).json({ error: "Błąd bazy danych" });
            res.send(`✅ Pomyślnie usunięto drużynę "${teamName}" z Discorda i bazy danych.`);
        });

    } catch (error) {
        console.error("Błąd usuwania:", error);
        res.status(500).json({ error: "Brak uprawnień bota do usunięcia roli/kanału." });
    }
});

app.get('/db-data/:table', (req, res) => {
    const tableName = req.params.table;
    const allowedTables = ['faq', 'verifications'];

    if (!allowedTables.includes(tableName)) {
        return res.status(400).json({ error: "Nieprawidłowa tabela" });
    }

    db.query(`SELECT * FROM ${tableName} ORDER BY id DESC`, (err, results) => {
        if (err) return res.status(500).json({ error: "Błąd bazy danych" });
        res.json(results);
    });
});

app.post('/bot/status', (req, res) => {
    const action = req.body.action;
    if (action === 'restart') {
        res.send("<script>alert('Restartowanie...'); window.location.href='/';</script>");
        process.exit(0);
    } else if (action === 'stop') {
        client.destroy();
        res.send("<script>alert('Bot zatrzymany'); window.location.href='/';</script>");
    } else if (action === 'start') {
        client.login(config.token);
        res.send("<script>alert('Próba uruchomienia...'); window.location.href='/';</script>");
    }
});

app.listen(webPort, () => {
    console.log(`\n========================================`);
    console.log(`🚀 PANEL WWW: http://localhost:${webPort}`);
    console.log(`========================================\n`);
});

// --- LOGIKA DISCORD BOTA ---
const { GiveawaysManager } = require('discord-giveaways');
const menager = new GiveawaysManager(client, {
    storage: `./giveaways.json`,
    endedGiveawaysLifetime: 604800017,
    default: {
        botsCanWin: false,
        embedColor: config.color.deafult || "#5865F2",
        reaction: `🎉`,
    }
});

client.giveawaysManager = menager;
client.commands = new DJS.Collection();
client.slashCommands = new DJS.Collection();
client.events = new DJS.Collection();

["command", "slashCommand", "event"].forEach((handler) => {
    require(`./handlers/${handler}`)(client);
});

const verifyRoleId = "1476182858019246193"; 
const adminRoleId = "1476182858019246198";

client.on('interactionCreate', async (interaction) => {
    if (interaction.isCommand()) {
        const command = client.slashCommands.get(interaction.commandName);
        if (command) {
            try { return await command.execute(client, interaction); } 
            catch (e) { return await interaction.reply({ content: 'Błąd!', ephemeral: true }); }
        }
    }

    if (interaction.isButton()) {
        if (interaction.customId === 'WERYFIKACJA') {
            const member = interaction.member;
            if (member.roles.cache.has(verifyRoleId)) return interaction.reply({ content: 'Już to masz!', ephemeral: true });
            await member.roles.add(verifyRoleId);
            return interaction.reply({ content: '✅ Zweryfikowano!', ephemeral: true });
        }

        if (interaction.customId === 'START_WERYFIKACJA') {
            const codeFromId = crypto.randomInt(100000, 999999).toString();
            await interaction.reply({ content: `🔢 Kod: \`${codeFromId}\``, ephemeral: true });

            const filter = (m) => m.author.id === interaction.user.id;
            const collector = interaction.channel.createMessageCollector({ filter, time: 60000, max: 1 });

            collector.on("collect", async (msg) => {
                if (msg.content !== codeFromId) return interaction.followUp({ content: "❌ Zły kod.", ephemeral: true });
                await interaction.followUp({ content: "✅ Podaj: `Imię Nazwisko Drużyna`", ephemeral: true });

                const dataColl = interaction.channel.createMessageCollector({ filter, time: 60000, max: 1 });
                dataColl.on("collect", async (dMsg) => {
                    const p = dMsg.content.trim().split(/\s+/);
                    if (p.length < 3) return interaction.followUp({ content: "❌ Format!", ephemeral: true });

                    const imie = p[0], nazwisko = p[1], druzyna = p.slice(2).join(" ");
                    db.query("SELECT id FROM verifications WHERE druzyna = ? LIMIT 1", [druzyna], async (err, res) => {
                        const czyP = (res.length === 0);
                        const nRoli = czyP ? `${druzyna} - Kapitan` : druzyna;

                        let teamRole = interaction.guild.roles.cache.find(r => r.name === nRoli);
                        if (!teamRole) teamRole = await interaction.guild.roles.create({ name: nRoli, color: czyP ? "GOLD" : "BLUE" });

                        await interaction.member.roles.add([verifyRoleId, teamRole.id]);
                        db.query("INSERT INTO verifications (discord_id, username, code, imie, nazwisko, druzyna, verification_date) VALUES (?, ?, ?, ?, ?, ?, NOW())", 
                            [interaction.user.id, interaction.user.username, codeFromId, imie, nazwisko, druzyna]);

                        return interaction.followUp({ content: `✅ Sukces, ${imie}!`, ephemeral: true });
                    });
                });
            });
        }
    }
});

client.login(config.token);