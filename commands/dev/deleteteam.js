const { MessageEmbed } = require("discord.js");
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

const adminRoleId = "1475834312849883279";

module.exports = {
    name: "delete-team",
    permission: adminRoleId,
    execute: async (client, message, args) => {
        const teamName = args.join(" ");
        
        if (!teamName) {
            return message.reply("❌ Podaj nazwę drużyny do usunięcia. Przykład: `!delete-team TeamA`.");
        }

        try {
            let statusLog = [];

            const teamRole = message.guild.roles.cache.find(r => r.name === teamName);
            if (teamRole) {
                await teamRole.delete(`Usunięcie przez ${message.author.tag}`);
                statusLog.push(`✅ Rola: **Usunięta**`);
            } else {
                statusLog.push(`⚠️ Rola: **Nie znaleziono**`);
            }

            const channelName = `💬│${teamName}`;
            const teamChannel = message.guild.channels.cache.find(c => c.name === channelName && c.type === 'GUILD_TEXT');
            
            if (teamChannel) {
                await teamChannel.delete(`Usunięcie przez ${message.author.tag}`);
                statusLog.push(`✅ Kanał: **Usunięty**`);
            } else {
                statusLog.push(`⚠️ Kanał: **Nie znaleziono**`);
            }

            const sql = "DELETE FROM verifications WHERE druzyna = ?";
            db.query(sql, [teamName], (err, result) => {
                if (err) {
                    console.error("❌ Błąd bazy danych (usuwanie):", err);
                    statusLog.push(`❌ Baza danych: **Błąd SQL**`);
                } else {
                    statusLog.push(`✅ Baza danych: **Wyczyszczono (${result.affectedRows} rekordów)**`);
                }

                const embed = new MessageEmbed()
                    .setTitle(`Usuwanie zasobów: ${teamName}`)
                    .setColor("RED")
                    .setDescription(statusLog.join("\n"))
                    .setFooter({ text: `Akcja wykonana przez: ${message.author.username}` })
                    .setTimestamp();

                message.channel.send({ embeds: [embed] });
            });

        } catch (error) {
            console.error("❌ Krytyczny błąd podczas usuwania drużyny:", error);
            message.reply("❌ Wystąpił błąd podczas usuwania. Sprawdź konsolę i uprawnienia bota.");
        }
    }
};