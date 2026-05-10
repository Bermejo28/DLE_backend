const express = require('express');
const productController = require('../controllers/productController');

const router = express.Router();

router.get('/', productController.getProducts);
router.get('/:product_id', productController.getProductWithKilograms);
router.post('/', productController.addProduct);
router.post('/kilogram-option/add', productController.addKilogramOption);
router.put('/kilogram-option/:id', productController.updateKilogramOption);
router.delete('/kilogram-option/:id', productController.deleteKilogramOption);

module.exports = router;