const Content = require('../models/Content')

exports.getAllContent = async (req, res) => {
  try {
    const content = await Content.find()
    res.status(200).json({ success: true, content })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

exports.getContentByPage = async (req, res) => {
  try {
    const { page } = req.params
    const content = await Content.find({ page })
    res.status(200).json({ success: true, content })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

exports.getHistory = async (req, res) => {
  try {
    const record = await Content.findOne({ key: req.params.key }).select('+history').lean()
    res.json({ success: true, history: record?.history || [] })
  } catch {
    res.status(500).json({ success: false, message: 'Could not load history' })
  }
}

exports.updateContent = async (req, res) => {
  try {
    const { key } = req.params
    const { content: newContent, page, label, type } = req.body

    if (newContent == null) {
      return res.status(400).json({ success: false, message: 'Content is required' })
    }

    const updatePayload = {
      content: newContent,
      ...(page ? { page } : {}),
      ...(label ? { label } : {}),
      ...(type ? { type } : {}),
    }

    const defaults = {}
    if (!label) defaults.label = key
    if (!page && key.includes('.')) defaults.page = key.split('.')[0]

    const previous = await Content.findOne({ key }).select('content updatedAt').lean()
    const update = { $set: updatePayload, $setOnInsert: defaults }
    if (typeof previous?.content === 'string' && previous.content !== newContent) {
      update.$push = { history: {
        $each: [{ text: previous.content, savedAt: previous.updatedAt || new Date() }],
        $position: 0, $slice: 10,
      } }
    }
    const updated = await Content.findOneAndUpdate(
      previous ? { key, updatedAt: previous.updatedAt } : { key, _id: { $exists: false } },
      update,
      { new: true, upsert: !previous, runValidators: true, setDefaultsOnInsert: true }
    )
    if (!updated) return res.status(409).json({ success: false, message: 'Content changed. Reload before saving.' })
    res.status(200).json({ success: true, content: updated })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}
