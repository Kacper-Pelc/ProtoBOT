const { 
    MessageActionRow, 
    MessageButton, 
    MessageEmbed 
} = require("discord.js");
const crypto = require("crypto");
const mysql = require("mysql2");

const db = mysql.createPool({
    host: "127.0.0.1",
    user: "root",
    password: "",
    database: "protobot",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const verifyRoleId = "1458132314222629048"; 
const adminRoleId = "1458132314222629048";  

module.exports = {
    name: "verify-teams",
    permission: adminRoleId,
    execute: async (client, message, args) => {
        const code = crypto.randomInt(100000, 999999).toString();

        const row = new MessageActionRow().addComponents(
            new MessageButton()
                .setCustomId(`WERYFIKACJA_${code}`)
                .setStyle('PRIMARY')
                .setLabel("Zweryfikuj!")
        );

        const embed = new MessageEmbed()
            .setColor("RED")
            .setTitle("Weryfikacja")
            .setDescription(
                `Aby w pełni korzystać z serwera, kliknij przycisk poniżej.\n` +
                `Po kliknięciu podaj **kod**, a następnie **imię, nazwisko i nazwę drużyny**.`
            );

        await message.channel.send({ embeds: [embed], components: [row] });

        const filter = (interaction) => interaction.customId.startsWith("WERYFIKACJA_");
        const collector = message.channel.createMessageComponentCollector({ filter, time: 300000 });

        collector.on("collect", async (interaction) => {
            const codeFromId = interaction.customId.split("_")[1];
            
            await interaction.reply({ content: `🔢 Wprowadź kod: \`${codeFromId}\``, ephemeral: true });

            const messageFilter = (m) => m.author.id === interaction.user.id;
            const messageCollector = interaction.channel.createMessageCollector({ filter: messageFilter, time: 60000, max: 1 });

            messageCollector.on("collect", async (msg) => {
                if (msg.content !== codeFromId) {
                    return interaction.followUp({ content: "❌ Niepoprawny kod. Spróbuj kliknąć przycisk jeszcze raz.", ephemeral: true });
                }

                if (msg.deletable) await msg.delete();
                await interaction.followUp({ content: "✅ Kod poprawny! Podaj dane w formacie:\n`Imię Nazwisko Drużyna`", ephemeral: true });

                const dataCollector = interaction.channel.createMessageCollector({ filter: messageFilter, time: 60000, max: 1 });

                dataCollector.on("collect", async (dataMsg) => {
                    const parts = dataMsg.content.trim().split(/\s+/);
                    if (parts.length < 3) {
                        return interaction.followUp({ content: "❌ Błędny format! Wpisz: `Imię Nazwisko Drużyna` (np. Jan Kowalski TeamA)", ephemeral: true });
                    }

                    const imie = parts[0];
                    const nazwisko = parts[1];
                    const druzyna = parts.slice(2).join(" ");

                    if (dataMsg.deletable) await dataMsg.delete();

                    try {
                        const member = interaction.guild.members.cache.get(interaction.user.id);
                        if (!member) return;

                        let teamRole = interaction.guild.roles.cache.find(r => r.name === druzyna);
                        if (!teamRole) {
                            teamRole = await interaction.guild.roles.create({
                                name: druzyna,
                                color: "BLUE",
                                reason: `Weryfikacja: nowa drużyna ${druzyna}`
                            });
                        }

                        let category = interaction.guild.channels.cache.find(c => c.name === "Drużyny" && c.type === 'GUILD_CATEGORY');
                        if (!category) {
                            category = await interaction.guild.channels.create("Drużyny", {
                                type: 'GUILD_CATEGORY',
                                permissionOverwrites: [
                                    { id: interaction.guild.id, deny: ['VIEW_CHANNEL'] }
                                ]
                            });
                        }

                        const textChannel = await interaction.guild.channels.create(`💬│${druzyna}`, {
                            type: 'GUILD_TEXT',
                            parent: category.id,
                            permissionOverwrites: [
                                { id: interaction.guild.id, deny: ['VIEW_CHANNEL'] },
                                { id: teamRole.id, allow: ['VIEW_CHANNEL', 'SEND_MESSAGES'] },
                                { id: adminRoleId, allow: ['VIEW_CHANNEL', 'SEND_MESSAGES', 'MANAGE_MESSAGES'] }
                            ]
                        });

                      

                        await member.roles.add([verifyRoleId, teamRole.id]);

                        const sql = "INSERT INTO verifications (discord_id, username, code, imie, nazwisko, druzyna, verification_date) VALUES (?, ?, ?, ?, ?, ?, NOW())";
                        db.query(sql, [interaction.user.id, interaction.user.username, codeFromId, imie, nazwisko, druzyna], (err) => {
                            if (err) console.error("❌ Baza danych error:", err);
                        });

                        await interaction.followUp({
                            content: `✅ Gotowe! Zostałeś zweryfikowany jako **${imie} ${nazwisko}** z drużyny **${druzyna}**. Masz dostęp do swoich kanałów!`,
                            ephemeral: true
                        });

                    } catch (error) {
                        console.error("❌ Krytyczny błąd podczas tworzenia kanałów/roli:", error);
                        await interaction.followUp({ content: "❌ Wystąpił błąd techniczny (prawdopodobnie brak uprawnień bota).", ephemeral: true });
                    }
                });
            });
        });
    }
};