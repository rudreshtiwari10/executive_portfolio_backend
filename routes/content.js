const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
  heroController,
  aboutController,
  expertiseController,
  companyController,
  achievementController,
  contentSectionController,
  serviceController,
  globalPresenceController,
  leadershipPhilosophyController,
  getActiveHero,
  getAllActiveContent
} = require('../controllers/contentController');

// Public routes - for frontend display
router.get('/public/hero', getActiveHero);
router.get('/public/all', getAllActiveContent);
router.get('/public/expertises', expertiseController.getAll);
router.get('/public/companies', companyController.getAll);
router.get('/public/achievements', achievementController.getAll);

// ===== PROTECTED ADMIN ROUTES =====
// All routes below require authentication

// Hero Section Routes
router.get('/admin/hero', authenticate, heroController.getAll);
router.get('/admin/hero/:id', authenticate, heroController.getById);
router.post('/admin/hero', authenticate, heroController.create);
router.put('/admin/hero/:id', authenticate, heroController.update);
router.delete('/admin/hero/:id', authenticate, heroController.delete);

// About Section Routes
router.get('/admin/about', authenticate, aboutController.getAll);
router.get('/admin/about/:id', authenticate, aboutController.getById);
router.post('/admin/about', authenticate, aboutController.create);
router.put('/admin/about/:id', authenticate, aboutController.update);
router.delete('/admin/about/:id', authenticate, aboutController.delete);

// Expertise Routes
router.get('/admin/expertise', authenticate, expertiseController.getAll);
router.get('/admin/expertise/:id', authenticate, expertiseController.getById);
router.post('/admin/expertise', authenticate, expertiseController.create);
router.put('/admin/expertise/:id', authenticate, expertiseController.update);
router.delete('/admin/expertise/:id', authenticate, expertiseController.delete);

// Company Routes
router.get('/admin/company', authenticate, companyController.getAll);
router.get('/admin/company/:id', authenticate, companyController.getById);
router.post('/admin/company', authenticate, companyController.create);
router.put('/admin/company/:id', authenticate, companyController.update);
router.delete('/admin/company/:id', authenticate, companyController.delete);

// Achievement Routes
router.get('/admin/achievement', authenticate, achievementController.getAll);
router.get('/admin/achievement/:id', authenticate, achievementController.getById);
router.post('/admin/achievement', authenticate, achievementController.create);
router.put('/admin/achievement/:id', authenticate, achievementController.update);
router.delete('/admin/achievement/:id', authenticate, achievementController.delete);

// Content Section Routes (Flexible sections)
router.get('/admin/section', authenticate, contentSectionController.getAll);
router.get('/admin/section/:id', authenticate, contentSectionController.getById);
router.post('/admin/section', authenticate, contentSectionController.create);
router.put('/admin/section/:id', authenticate, contentSectionController.update);
router.delete('/admin/section/:id', authenticate, contentSectionController.delete);

// Service Routes
router.get('/admin/service', authenticate, serviceController.getAll);
router.get('/admin/service/:id', authenticate, serviceController.getById);
router.post('/admin/service', authenticate, serviceController.create);
router.put('/admin/service/:id', authenticate, serviceController.update);
router.delete('/admin/service/:id', authenticate, serviceController.delete);

// Global Presence Routes
router.get('/admin/global-presence', authenticate, globalPresenceController.getAll);
router.get('/admin/global-presence/:id', authenticate, globalPresenceController.getById);
router.post('/admin/global-presence', authenticate, globalPresenceController.create);
router.put('/admin/global-presence/:id', authenticate, globalPresenceController.update);
router.delete('/admin/global-presence/:id', authenticate, globalPresenceController.delete);

// Leadership Philosophy Routes
router.get('/admin/leadership-philosophy', authenticate, leadershipPhilosophyController.getAll);
router.get('/admin/leadership-philosophy/:id', authenticate, leadershipPhilosophyController.getById);
router.post('/admin/leadership-philosophy', authenticate, leadershipPhilosophyController.create);
router.put('/admin/leadership-philosophy/:id', authenticate, leadershipPhilosophyController.update);
router.delete('/admin/leadership-philosophy/:id', authenticate, leadershipPhilosophyController.delete);

module.exports = router;
