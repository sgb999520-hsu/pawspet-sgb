import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Supabase setup
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey || supabaseUrl === 'YOUR_SUPABASE_URL' || supabaseKey === 'YOUR_SUPABASE_ANON_KEY') {
    console.error('CRITICAL ERROR: SUPABASE_URL or SUPABASE_ANON_KEY is missing or contains placeholders in .env');
    console.error('Please update your .env file with actual credentials from the Supabase dashboard.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// API Routes

// Get all pets
app.get('/api/pets', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('pets')
            .select('*')
            .order('id', { ascending: true });

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get user likes
app.get('/api/likes/:userId', async (req, res) => {
    const { userId } = req.params;
    try {
        const { data, error } = await supabase
            .from('likes')
            .select('pet_id')
            .eq('user_id', userId);

        if (error) throw error;
        res.json(data.map(l => l.pet_id));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Toggle like
app.post('/api/likes', async (req, res) => {
    const { userId, petId } = req.body;
    try {
        // Check if like exists
        const { data: existingLike, error: checkError } = await supabase
            .from('likes')
            .select('*')
            .eq('user_id', userId)
            .eq('pet_id', petId)
            .maybeSingle();

        if (checkError) throw checkError;

        if (existingLike) {
            // Remove like
            const { error: deleteError } = await supabase
                .from('likes')
                .delete()
                .eq('user_id', userId)
                .eq('pet_id', petId);
            if (deleteError) throw deleteError;
            return res.json({ status: 'removed' });
        } else {
            // Add like
            const { error: insertError } = await supabase
                .from('likes')
                .insert([{ user_id: userId, pet_id: petId }]);
            if (insertError) throw insertError;
            return res.json({ status: 'added' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Applications
app.get('/api/applications', async (req, res) => {
    const { data, error } = await supabase
        .from('applications')
        .select(`
            *,
            pets (*),
            users (*)
        `)
        .order('created_at', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

app.get('/api/applications/user/:userId', async (req, res) => {
    const { userId } = req.params;
    const { data, error } = await supabase
        .from('applications')
        .select(`
            *,
            pets (*)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

app.post('/api/applications', async (req, res) => {
    const { userId, petId } = req.body;

    // 1. Create Application
    const { data: appData, error: appError } = await supabase
        .from('applications')
        .insert([{ user_id: userId, pet_id: petId, status: 'pending' }])
        .select()
        .single();

    if (appError) return res.status(400).json({ error: appError.message });

    // 2. Create Initial Notification for User
    await supabase.from('notifications').insert([{
        user_id: userId,
        title: '申請已送出',
        message: '您的領養申請已收到，工作人員將在 2-3 個工作天內完成初步審核。'
    }]);

    res.json(appData);
});

// Update Application Status (Admin)
app.put('/api/applications/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status, userId, petName } = req.body;

    const { data, error } = await supabase
        .from('applications')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

    if (error) return res.status(400).json({ error: error.message });

    // Trigger Notification
    const title = status === 'approved' ? '領養申請通過！' : '領養申請狀態更新';
    const message = status === 'approved'
        ? `恭喜！您對 ${petName} 的領養申請已通過審核，我們將儘快與您聯繫安排面談。`
        : `很抱歉，您對 ${petName} 的領養申請未通過本次審核。`;

    await supabase.from('notifications').insert([{
        user_id: userId,
        title,
        message
    }]);

    res.json(data);
});

// Notifications
app.get('/api/notifications/:userId', async (req, res) => {
    const { userId } = req.params;
    const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

app.put('/api/notifications/:id/read', async (req, res) => {
    const { id } = req.params;
    const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ success: true });
});

// Registration
app.post('/api/register', async (req, res) => {
    const { id, email, name, avatarUrl } = req.body;
    const { data, error } = await supabase
        .from('users')
        .insert([{ id, email, name, avatar_url: avatarUrl }])
        .select()
        .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
});

// Login
app.post('/api/login', async (req, res) => {
    const { email } = req.body;
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

    if (error) return res.status(404).json({ error: 'User not found' });
    res.json(data);
});

const server = app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});

process.on('SIGTERM', () => {
    server.close(() => {
        console.log('Process terminated');
    });
});
