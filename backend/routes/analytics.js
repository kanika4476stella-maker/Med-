const express = require('express');
const router = express.Router();
const MedicineRequest = require('../models/MedicineRequest');
const Store = require('../models/Store');
const SearchLog = require('../models/SearchLog');
const { protectStore } = require('../middleware/auth');
const ExcelJS = require('exceljs');

// @GET /api/analytics/store - Store analytics
router.get('/store', protectStore, async (req, res) => {
  try {
    const store = await Store.findById(req.store._id);

    // Response rate
    const responseRate =
      store.stats.totalRequests > 0
        ? Math.round(
            ((store.stats.availableResponses + store.stats.notAvailableResponses) /
              store.stats.totalRequests) *
              100
          )
        : 0;

    // Availability rate
    const availabilityRate =
      store.stats.availableResponses + store.stats.notAvailableResponses > 0
        ? Math.round(
            (store.stats.availableResponses /
              (store.stats.availableResponses + store.stats.notAvailableResponses)) *
              100
          )
        : 0;

    // Recent requests with responses from this store
    const recentRequests = await MedicineRequest.find({
      'responses.store': req.store._id,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('medicineName createdAt responses');

    // Demand trends - group by medicine name
    const demandAggregation = await MedicineRequest.aggregate([
      {
        $match: {
          'storesNotified.store': req.store._id,
          createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: '$medicineName',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Daily request count for the last 7 days
    const dailyRequests = await MedicineRequest.aggregate([
      {
        $match: {
          'storesNotified.store': req.store._id,
          createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      analytics: {
        stats: store.stats,
        responseRate,
        availabilityRate,
        demandTrends: demandAggregation,
        dailyRequests,
        recentRequests: recentRequests.map(r => ({
          medicine: r.medicineName,
          createdAt: r.createdAt,
          myResponse: r.responses.find(resp => resp.store?.toString() === req.store._id.toString()),
        })),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @GET /api/analytics/export/searches - Export search logs to Excel
router.get('/export/searches', async (req, res) => {
  try {
    const logs = await SearchLog.find().sort({ timestamp: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Search Logs');

    worksheet.columns = [
      { header: 'Medicine Name', key: 'query', width: 25 },
      { header: 'Date', key: 'date', width: 15 },
      { header: 'Time', key: 'time', width: 12 },
      { header: 'Latitude', key: 'lat', width: 12 },
      { header: 'Longitude', key: 'lng', width: 12 },
      { header: 'Address', key: 'address', width: 40 },
    ];

    logs.forEach(log => {
      worksheet.addRow({
        query: log.query,
        date: log.timestamp.toLocaleDateString(),
        time: log.timestamp.toLocaleTimeString(),
        lat: log.location?.lat || 'N/A',
        lng: log.location?.lng || 'N/A',
        address: log.location?.address || 'N/A',
      });
    });

    // Styling
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    };

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=medifind_searches.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
