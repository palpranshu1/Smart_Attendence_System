import Config from '../models/Config.js';

// @desc    Get global config
// @route   GET /api/config
// @access  Private
export const getConfig = async (req, res) => {
  try {
    let config = await Config.findOne();
    if (!config) {
      config = await Config.create({ targetPercentage: 75 });
    }
    res.json(config);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update global config
// @route   PUT /api/config
// @access  Admin
export const updateConfig = async (req, res) => {
  try {
    let config = await Config.findOne();
    if (!config) {
      config = await Config.create({ targetPercentage: 75 });
    }

    config.targetPercentage = req.body.targetPercentage || config.targetPercentage;
    const updated = await config.save();

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
