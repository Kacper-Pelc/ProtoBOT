const { readdirSync } = require("fs");

module.exports = (client) => {
    const eventDirs = readdirSync("./events/");

    eventDirs.forEach((dir) => {
        const eventFiles = readdirSync(`./events/${dir}/`).filter((file) => file.endsWith(".js"));

        eventFiles.forEach((file) => {
            const event = require(`../events/${dir}/${file}`);
            
            if (event.once) {
                client.once(event.name, (...args) => event.execute(...args, client));
            } else {
                client.on(event.name, (...args) => event.execute(...args, client));
            }
            
            client.events.set(event.name, event);
        });
    });
}