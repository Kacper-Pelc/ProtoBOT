const { readdirSync } = require("fs");
const ascii = require("ascii-table");

let table = new ascii("Slash Commands");
table.setHeading("SLASH COMMAND", "LOAD STATUS");

module.exports = (client) => {
    const slashArray = [];
    const slashDirs = readdirSync("./slashCommands/");

    slashDirs.forEach((dir) => {
        const slashFiles = readdirSync(`./slashCommands/${dir}/`).filter((file) => file.endsWith(".js"));

        slashFiles.forEach((file) => {
            const slashCommand = require(`../slashCommands/${dir}/${file}`);

            if(slashCommand.name && slashCommand.execute) {
                client.slashCommands.set(slashCommand.name, slashCommand);
                
                slashArray.push({
                    name: slashCommand.name,
                    description: slashCommand.description || "Brak opisu",
                    options: slashCommand.options || [],
                    type: "CHAT_INPUT"
                });

                table.addRow(file, "✅");
            } else {
                table.addRow(file, "❎ (Brak name/execute)");
            };
        });
    });

    console.log(table.toString());

    client.once("ready", async () => {
        try {
            console.log('🔄 Rozpoczynam rejestrację Slash Commands...');
            
         
            
            await client.application.commands.set(slashArray);
            
            console.log('✅ Slash Commands zarejestrowane globalnie!');
        } catch (err) {
            console.error("❌ Błąd podczas rejestracji komend:", err);
        };
    });
}