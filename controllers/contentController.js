const HeroSection = require('../models/HeroSection');
const AboutSection = require('../models/AboutSection');
const Expertise = require('../models/Expertise');
const Company = require('../models/Company');
const Achievement = require('../models/Achievement');
const ContentSection = require('../models/ContentSection');
const Service = require('../models/Service');
const GlobalPresence = require('../models/GlobalPresence');
const LeadershipPhilosophy = require('../models/LeadershipPhilosophy');

// Generic CRUD operations factory
const createCrudController = (Model, modelName) => {
  return {
    // Get all items
    getAll: async (req, res) => {
      try {
        const items = await Model.find().sort({ order: 1, createdAt: -1 });
        res.status(200).json({
          success: true,
          count: items.length,
          data: items
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          message: `Failed to fetch ${modelName}`,
          error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
      }
    },

    // Get single item by ID
    getById: async (req, res) => {
      try {
        const item = await Model.findById(req.params.id);

        if (!item) {
          return res.status(404).json({
            success: false,
            message: `${modelName} not found`
          });
        }

        res.status(200).json({
          success: true,
          data: item
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          message: `Failed to fetch ${modelName}`,
          error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
      }
    },

    // Create new item
    create: async (req, res) => {
      try {
        const item = await Model.create(req.body);

        res.status(201).json({
          success: true,
          message: `${modelName} created successfully`,
          data: item
        });
      } catch (error) {
        res.status(400).json({
          success: false,
          message: `Failed to create ${modelName}`,
          error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
      }
    },

    // Update item
    update: async (req, res) => {
      try {
        const item = await Model.findByIdAndUpdate(
          req.params.id,
          req.body,
          {
            new: true,
            runValidators: true
          }
        );

        if (!item) {
          return res.status(404).json({
            success: false,
            message: `${modelName} not found`
          });
        }

        res.status(200).json({
          success: true,
          message: `${modelName} updated successfully`,
          data: item
        });
      } catch (error) {
        res.status(400).json({
          success: false,
          message: `Failed to update ${modelName}`,
          error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
      }
    },

    // Delete item
    delete: async (req, res) => {
      try {
        const item = await Model.findByIdAndDelete(req.params.id);

        if (!item) {
          return res.status(404).json({
            success: false,
            message: `${modelName} not found`
          });
        }

        res.status(200).json({
          success: true,
          message: `${modelName} deleted successfully`
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          message: `Failed to delete ${modelName}`,
          error: process.env.NODE_ENV === 'development' ? error.message : {}
        });
      }
    }
  };
};

// Create controllers for each model
const heroController = createCrudController(HeroSection, 'Hero Section');
const aboutController = createCrudController(AboutSection, 'About Section');
const expertiseController = createCrudController(Expertise, 'Expertise');
const companyController = createCrudController(Company, 'Company');
const achievementController = createCrudController(Achievement, 'Achievement');
const contentSectionController = createCrudController(ContentSection, 'Content Section');
const serviceController = createCrudController(Service, 'Service');
const globalPresenceController = createCrudController(GlobalPresence, 'Global Presence');
const leadershipPhilosophyController = createCrudController(LeadershipPhilosophy, 'Leadership Philosophy');

// Get active hero section (public route)
const getActiveHero = async (req, res) => {
  try {
    const hero = await HeroSection.findOne({ isActive: true });

    if (!hero) {
      return res.status(404).json({
        success: false,
        message: 'No active hero section found'
      });
    }

    res.status(200).json({
      success: true,
      data: hero
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch hero section',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

// Get all active content (public route)
const getAllActiveContent = async (req, res) => {
  try {
    const [hero, about, expertises, companies, achievements, contentSections, services, globalPresence, leadershipPhilosophy] = await Promise.all([
      HeroSection.findOne({ isActive: true }),
      AboutSection.findOne({ isActive: true }),
      Expertise.find({ isActive: true }).sort({ order: 1 }),
      Company.find({ isActive: true }).sort({ order: 1 }),
      Achievement.find({ isActive: true }).sort({ order: 1 }),
      ContentSection.find({ isActive: true }).sort({ order: 1 }),
      Service.find({ isActive: true }).sort({ displayOrder: 1 }),
      GlobalPresence.find({ isActive: true }).sort({ displayOrder: 1 }),
      LeadershipPhilosophy.find({ isActive: true }).sort({ displayOrder: 1 })
    ]);

    res.status(200).json({
      success: true,
      data: {
        hero,
        about,
        expertises,
        companies,
        achievements,
        contentSections,
        services,
        globalPresence,
        leadershipPhilosophy
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch content',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
};

module.exports = {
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
};
