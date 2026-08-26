module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        console.log(`[INFO] Zalogowano jako ${client.user.tag}`);
        
        // Ustawienie statusu
        client.user.setActivity('ProtoLab', { type: 'WATCHING' });
        
        console.log(`🚀 PANEL WWW: http://localhost:8080`);
    }
};