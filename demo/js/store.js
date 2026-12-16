// LocalStorage-backed state store for Tuklas Pinas Static Demo

import {
    INITIAL_USERS,
    INITIAL_VISITED,
    INITIAL_ITINERARIES,
    INITIAL_POSTS,
    INITIAL_TODOS
} from './seed.js';

const STORAGE_KEY = 'tuklas_pinas_static_demo_v1';

function clone(data) {
    return JSON.parse(JSON.stringify(data));
}

function defaultState() {
    return {
        currentUserId: 'u-1',
        users: clone(INITIAL_USERS),
        visitedByUser: {
            'u-1': clone(INITIAL_VISITED),
            'u-2': ['cebu', 'bohol', 'siquijor', 'negros-oriental', 'iloilo', 'guimaras', 'aklan', 'palawan'],
            'u-3': ['benguet', 'ifugao', 'mountain-province', 'kalinga', 'abra', 'ilocos-sur', 'ilocos-norte', 'la-union', 'batanes'],
            'u-4': ['albay', 'sorsogon', 'camarines-sur', 'batangas', 'rizal', 'laguna', 'surigao-del-norte']
        },
        itineraries: clone(INITIAL_ITINERARIES),
        posts: clone(INITIAL_POSTS),
        todosByUser: {
            'u-1': clone(INITIAL_TODOS)
        }
    };
}

class DemoStore {
    constructor() {
        this.state = this.load();
        this.listeners = new Set();
    }

    load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return defaultState();
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.itineraries)) {
                return defaultState();
            }
            return parsed;
        } catch {
            return defaultState();
        }
    }

    save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        } catch {
            // Ignore quota errors in restricted/private browsing
        }
        this.listeners.forEach((fn) => fn(this.state));
    }

    subscribe(fn) {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
    }

    reset() {
        this.state = defaultState();
        this.save();
    }

    // Users & simulated auth
    getCurrentUser() {
        if (!this.state.currentUserId) return null;
        return this.state.users.find((u) => u.id === this.state.currentUserId) || null;
    }

    getUserById(id) {
        return this.state.users.find((u) => u.id === id) || {
            id: 'unknown',
            firstName: 'Guest',
            lastName: 'Traveler',
            userType: 'Explorer',
            avatar: ''
        };
    }

    login(email) {
        const normalized = email.trim().toLowerCase();
        const found = this.state.users.find((u) => u.email.toLowerCase() === normalized);
        if (!found) return { ok: false, error: 'No local demo account found with that email. Try Register or pick a demo account below.' };
        this.state.currentUserId = found.id;
        this.save();
        return { ok: true, user: found };
    }

    switchUser(userId) {
        const found = this.state.users.find((u) => u.id === userId);
        if (!found) return;
        this.state.currentUserId = found.id;
        this.save();
    }

    register({ firstName, lastName, email, userType }) {
        const normalized = email.trim().toLowerCase();
        if (this.state.users.some((u) => u.email.toLowerCase() === normalized)) {
            return { ok: false, error: 'That email already exists in this browser’s demo accounts.' };
        }
        const newUser = {
            id: 'u-' + Date.now(),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: normalized,
            userType: userType || 'Project 81 Explorer',
            role: 'traveler',
            bio: 'Exploring the 81 provinces of the Philippines on Tuklas Pinas.',
            avatar: '',
            joinedAt: new Date().toISOString().slice(0, 10)
        };
        this.state.users.push(newUser);
        this.state.visitedByUser[newUser.id] = [];
        this.state.todosByUser[newUser.id] = [
            { id: 't-' + Date.now(), task: 'Pick your first Project 81 province on the Discover map', completed: false, province: 'General' }
        ];
        this.state.currentUserId = newUser.id;
        this.save();
        return { ok: true, user: newUser };
    }

    logout() {
        this.state.currentUserId = null;
        this.save();
    }

    updateProfile(updates) {
        const user = this.getCurrentUser();
        if (!user) return;
        Object.assign(user, updates);
        this.save();
    }

    // Project 81 visited provinces
    getVisitedProvinces(userId = this.state.currentUserId) {
        if (!userId) return [];
        return this.state.visitedByUser[userId] || [];
    }

    toggleVisitedProvince(provinceId) {
        const user = this.getCurrentUser();
        if (!user) return { ok: false, needsAuth: true };
        const list = this.state.visitedByUser[user.id] || [];
        const idx = list.indexOf(provinceId);
        let added = false;
        if (idx >= 0) {
            list.splice(idx, 1);
        } else {
            list.push(provinceId);
            added = true;
        }
        this.state.visitedByUser[user.id] = list;
        this.save();
        return { ok: true, added };
    }

    // Itineraries
    addItinerary(itinerary) {
        const user = this.getCurrentUser();
        if (!user) return { ok: false, needsAuth: true };
        const entry = {
            ...itinerary,
            id: 'it-' + Date.now(),
            userId: user.id,
            createdAt: new Date().toISOString().slice(0, 10)
        };
        this.state.itineraries.unshift(entry);
        // Automatically mark province visited if user created an itinerary for it? Keep optional, don't force
        this.save();
        return { ok: true, entry };
    }

    deleteItinerary(id) {
        this.state.itineraries = this.state.itineraries.filter((i) => i.id !== id);
        this.save();
    }

    // Posts, reactions, threaded comments
    savePost({ id, title, provinceId, provinceName, body, coverImage }) {
        const user = this.getCurrentUser();
        if (!user) return { ok: false, needsAuth: true };
        if (id) {
            const existing = this.state.posts.find((p) => p.id === id);
            if (existing) {
                existing.title = title;
                existing.provinceId = provinceId;
                existing.provinceName = provinceName;
                existing.body = body;
                if (coverImage) existing.coverImage = coverImage;
                this.save();
                return { ok: true, post: existing, updated: true };
            }
        }
        const post = {
            id: 'p-' + Date.now(),
            userId: user.id,
            title,
            provinceId,
            provinceName,
            body,
            coverImage: coverImage || './img/2.jpg',
            createdAt: new Date().toISOString().slice(0, 10),
            likes: [],
            dislikes: [],
            comments: []
        };
        this.state.posts.unshift(post);
        this.save();
        return { ok: true, post, updated: false };
    }

    deletePost(postId) {
        this.state.posts = this.state.posts.filter((p) => p.id !== postId);
        this.save();
    }

    toggleReaction(postId, type) {
        const user = this.getCurrentUser();
        if (!user) return { ok: false, needsAuth: true };
        const post = this.state.posts.find((p) => p.id === postId);
        if (!post) return { ok: false };
        const target = type === 'like' ? post.likes : post.dislikes;
        const other = type === 'like' ? post.dislikes : post.likes;
        const idx = target.indexOf(user.id);
        if (idx >= 0) {
            target.splice(idx, 1);
        } else {
            target.push(user.id);
            const otherIdx = other.indexOf(user.id);
            if (otherIdx >= 0) other.splice(otherIdx, 1);
        }
        this.save();
        return { ok: true };
    }

    addComment(postId, body) {
        const user = this.getCurrentUser();
        if (!user) return { ok: false, needsAuth: true };
        const post = this.state.posts.find((p) => p.id === postId);
        if (!post) return { ok: false };
        post.comments.push({
            id: 'c-' + Date.now(),
            userId: user.id,
            body: body.trim(),
            createdAt: new Date().toISOString().slice(0, 10),
            replies: []
        });
        this.save();
        return { ok: true };
    }

    addReply(postId, commentId, body) {
        const user = this.getCurrentUser();
        if (!user) return { ok: false, needsAuth: true };
        const post = this.state.posts.find((p) => p.id === postId);
        const comment = post?.comments.find((c) => c.id === commentId);
        if (!comment) return { ok: false };
        comment.replies.push({
            id: 'r-' + Date.now(),
            userId: user.id,
            body: body.trim(),
            createdAt: new Date().toISOString().slice(0, 10)
        });
        this.save();
        return { ok: true };
    }

    // Travel To-Do List
    getTodos() {
        const user = this.getCurrentUser();
        if (!user) return [];
        if (!this.state.todosByUser[user.id]) {
            this.state.todosByUser[user.id] = [];
        }
        return this.state.todosByUser[user.id];
    }

    addTodo(task, province = 'General') {
        const user = this.getCurrentUser();
        if (!user) return { ok: false, needsAuth: true };
        const list = this.getTodos();
        list.unshift({
            id: 't-' + Date.now(),
            task: task.trim(),
            province,
            completed: false
        });
        this.save();
        return { ok: true };
    }

    toggleTodo(todoId) {
        const list = this.getTodos();
        const item = list.find((t) => t.id === todoId);
        if (!item) return;
        item.completed = !item.completed;
        this.save();
    }

    deleteTodo(todoId) {
        const user = this.getCurrentUser();
        if (!user) return;
        this.state.todosByUser[user.id] = this.getTodos().filter((t) => t.id !== todoId);
        this.save();
    }
}

export const store = new DemoStore();
