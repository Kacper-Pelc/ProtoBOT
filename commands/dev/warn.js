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

console.log("✅ Połączono z MySQL!");

module.exports = {
    name: "warn",
    description: "Nadaje ostrzeżenie użytkownikowi.",
    permission: "1345778138592051211",
    async execute(client, message, args) {
        if (!message.member.permissions.has("KICK_MEMBERS") && !message.member.permissions.has("ADMINISTRATOR")) {
            return message.reply("❌ Nie masz uprawnień do użycia tej komendy.");
        }

        const user = message.mentions.members.first();
        if (!user) return message.reply("❌ Musisz oznaczyć użytkownika!");
        if (user.id === message.author.id) return message.reply("❌ Nie możesz dać warna samemu sobie!");
        if (user.permissions.has("ADMINISTRATOR")) return message.reply("❌ Nie możesz ostrzec administratora!");

        try {
            db.query(
                "SELECT warns FROM warns WHERE user_id = ? AND guild_id = ?",
                [user.id, message.guild.id],
                (err, results) => {
                    if (err) {
                        console.error("❌ Błąd zapytania MySQL:", err);
                        return message.reply("❌ Wystąpił błąd bazy danych.");
                    }

                    let currentWarns = results.length ? results[0].warns : 0;
                    currentWarns++;

                    if (results.length) {
                        db.query(
                            "UPDATE warns SET warns = ? WHERE user_id = ? AND guild_id = ?",
                            [currentWarns, user.id, message.guild.id]
                        );
                    } else {
                        db.query(
                            "INSERT INTO warns (user_id, guild_id, warns) VALUES (?, ?, ?)",
                            [user.id, message.guild.id, currentWarns]
                        );
                    }

                    const embed = new MessageEmbed()
                        .setTitle("🚨 Ostrzeżenie!")
                        .setColor("#ff0000")
                        .setDescription(`Użytkownik ${user} otrzymał ostrzeżenie.\nLiczba warnów: **${currentWarns}**`)
                        .setFooter(`Ostrzeżenie nadane przez ${message.author.tag}`, message.author.displayAvatarURL());

                    message.channel.send({ embeds: [embed] });

                    if (currentWarns >= 3) {
                        if (!user.kickable) {
                            return message.channel.send("❌ Nie mogę wyrzucić tego użytkownika! Ma wyższą rangę.");
                        }

                        user.kick("Przekroczono limit warnów (3/3)").then(() => {
                            message.channel.send(`✅ ${user} został wyrzucony z serwera za przekroczenie 3 warnów.`);
                            db.query("DELETE FROM warns WHERE user_id = ? AND guild_id = ?", [user.id, message.guild.id]);
                        }).catch(error => {
                            console.error("❌ Błąd podczas wyrzucania użytkownika:", error);
                            message.channel.send("❌ Nie udało się wyrzucić użytkownika.");
                        });
                    }
                }
            );
        } catch (error) {
            console.error("❌ Błąd:", error);
            message.reply("❌ Wystąpił błąd.");
        }
    }
};
