import { useState } from "react";
import { useForm, router } from "@inertiajs/react";
import Modal from "@/Components/Modal";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import TextInput from "@/Components/TextInput";
import { toast, toastUtils } from "@/utils/toast";

export default function AddItemModal({
    show,
    onClose,
    brands,
    models,
    colors,
    onDataAdded = null, // Add callback prop to notify parent of new data
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        item_id: "",
        sku_id: "",
        barcode: "",
        item_name: "",
        brand: "",
        model: "",
        color: "",
        description: "",
        picture: null,
        cost_price: "",
        retail_price: "",
    });

    const [showAddBrand, setShowAddBrand] = useState(false);
    const [showAddModel, setShowAddModel] = useState(false);
    const [showAddColor, setShowAddColor] = useState(false);
    const [newBrand, setNewBrand] = useState("");
    const [newModel, setNewModel] = useState("");
    const [newColor, setNewColor] = useState("");

    const [filteredModels, setFilteredModels] = useState([]);
    const [filteredColors, setFilteredColors] = useState([]);
    const [isAddingBrand, setIsAddingBrand] = useState(false);
    const [isAddingModel, setIsAddingModel] = useState(false);
    const [isAddingColor, setIsAddingColor] = useState(false);

    const submit = (e) => {
        e.preventDefault();

        const formData = new FormData();
        Object.keys(data).forEach((key) => {
            if (data[key] !== null && data[key] !== "") {
                formData.append(key, data[key]);
            }
        });

        post(route("items.store"), {
            data: formData,
            forceFormData: true,
            onSuccess: (response) => {
                // Backend handles success message via flash
                reset();
                onClose();
            },
            onError: (errors) => {
                console.error("Add item errors:", errors);
            },
        });
    };

    const handleClose = () => {
        reset();
        onClose();
    };

    const handleBrandChange = (brandName) => {
        setData("brand", brandName);
        setData("model", ""); // Reset model when brand changes
        setData("color", ""); // Reset color when brand changes

        // Filter models based on selected brand
        const brand = brands.find((b) => (b.name || b) === brandName);
        if (brand) {
            const brandId = brand.id || brand;
            const brandModels = models.filter(
                (m) => m.brand_id === brandId || m.brand === brandName
            );
            setFilteredModels(brandModels);
        } else {
            setFilteredModels([]);
        }

        // Clear filtered colors since model is reset
        setFilteredColors([]);
    };

    const handleModelChange = (modelName) => {
        setData("model", modelName);
        setData("color", ""); // Reset color when model changes

        // Filter colors based on selected model
        const selectedModel = models.find((m) => (m.name || m) === modelName);
        if (selectedModel) {
            // Filter colors that belong to this specific model
            const modelId = selectedModel.id || selectedModel;
            const modelColors = colors.filter(
                (c) => c.model_id === modelId || c.model === modelName
            );
            
            setFilteredColors(modelColors);
        } else {
            setFilteredColors([]);
        }
    };

    const handleAddBrand = async () => {
        if (!newBrand.trim()) return;

        setIsAddingBrand(true);

        try {
            // Use Inertia router.post instead of manual fetch for automatic CSRF handling
            router.post(route("brands.store"), { name: newBrand }, {
                onSuccess: (page) => {
                    // Check if we have a success message and brand data
                    if (page.props.flash.success && page.props.flash.brand) {
                        const newBrandData = page.props.flash.brand;
                        
                        // Set the newly created brand as selected and reset model/color
                        setData("brand", newBrandData.name);
                        setData("model", "");
                        setData("color", "");

                        // Clear filtered models since brand changed
                        setFilteredModels([]);
                        setFilteredColors([]);

                        // Show success message
                        toastUtils.apiSuccess("added", "brand");

                        // Notify parent component that new data was added
                        if (onDataAdded) {
                            onDataAdded('brand', newBrandData);
                        }
                    }

                    // Close the add brand modal
                    setNewBrand("");
                    setShowAddBrand(false);
                },
                onError: (errors) => {
                    console.error("Error adding brand:", errors);
                    toastUtils.apiError("add", "brand", errors.name || "Failed to add brand");
                },
                onFinish: () => {
                    setIsAddingBrand(false);
                }
            });
        } catch (error) {
            console.error("Error adding brand:", error);
            toastUtils.apiError("add", "brand", error.message);
            setIsAddingBrand(false);
        }
    };

    const handleAddModel = async () => {
        if (!newModel.trim() || !data.brand) return;

        const brand = brands.find((b) => b.name === data.brand);
        if (!brand) {
            toast.warning("Please select a brand first");
            return;
        }

        setIsAddingModel(true);

        try {
            // Use Inertia router.post instead of manual fetch for automatic CSRF handling
            router.post(route("models.store"), { 
                name: newModel, 
                brand_id: brand.id 
            }, {
                onSuccess: (page) => {
                    // Check if we have a success message and model data
                    if (page.props.flash.success && page.props.flash.model) {
                        const newModelData = page.props.flash.model;
                        
                        // Update the filtered models for the current brand
                        const updatedFilteredModels = [...filteredModels, newModelData];
                        setFilteredModels(updatedFilteredModels);

                        // Set the newly created model as selected and clear colors
                        setData("model", newModelData.name);
                        setData("color", "");

                        // Clear filtered colors since new model has no colors yet
                        setFilteredColors([]);

                        // Show success message
                        toastUtils.apiSuccess("added", "model");

                        // Notify parent component that new data was added
                        if (onDataAdded) {
                            onDataAdded('model', newModelData);
                        }
                    }

                    // Close the add model modal
                    setNewModel("");
                    setShowAddModel(false);
                },
                onError: (errors) => {
                    console.error("Error adding model:", errors);
                    toastUtils.apiError("add", "model", errors.name || "Failed to add model");
                },
                onFinish: () => {
                    setIsAddingModel(false);
                }
            });
        } catch (error) {
            console.error("Error adding model:", error);
            toastUtils.apiError("add", "model", error.message);
            setIsAddingModel(false);
        }
    };

    const handleAddColor = async () => {
        if (!newColor.trim()) return;

        // Get the selected brand and model
        const selectedBrand = brands.find((b) => b.name === data.brand);
        const selectedModel = models.find((m) => m.name === data.model);

        if (!selectedBrand || !selectedModel) {
            toast.warning("Please select both brand and model first");
            return;
        }

        setIsAddingColor(true);

        try {
            // Use Inertia router.post instead of manual fetch for automatic CSRF handling
            router.post(route("colors.store"), { 
                name: newColor, 
                brand_id: selectedBrand.id,
                model_id: selectedModel.id 
            }, {
                onSuccess: (page) => {
                    // Since the color was created successfully, we can construct the color object
                    // and add it to our local state immediately
                    const newColorData = {
                        id: Date.now(), // Temporary ID
                        name: newColor.trim(),
                        brand_id: selectedBrand.id,
                        model_id: selectedModel.id,
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString(),
                        brand: selectedBrand,
                        model: selectedModel
                    };
                    
                    // Notify parent component that new data was added
                    if (onDataAdded) {
                        onDataAdded('color', newColorData);
                    }

                    // Close the add color modal
                    setNewColor("");
                    setShowAddColor(false);

                    // Immediately add the new color to filtered colors
                    const updatedFilteredColors = [...filteredColors, newColorData];
                    setFilteredColors(updatedFilteredColors);
                    
                    // Set the newly created color as selected
                    setData("color", newColorData.name);

                    // Show success message
                    toastUtils.apiSuccess("added", "color");
                    
                },
                onError: (errors) => {
                    console.error("Error adding color:", errors);
                    toastUtils.apiError("add", "color", errors.name || "Failed to add color");
                },
                onFinish: () => {
                    setIsAddingColor(false);
                }
            });
        } catch (error) {
            console.error("Error adding color:", error);
            toastUtils.apiError("add", "color", error.message);
            setIsAddingColor(false);
        }
    };

    const handleCancelAddBrand = () => {
        setNewBrand("");
        setShowAddBrand(false);
        setIsAddingBrand(false);
        setData("brand", "");
    };

    const handleCancelAddModel = () => {
        setNewModel("");
        setShowAddModel(false);
        setIsAddingModel(false);
        setData("model", "");
    };

    const handleCancelAddColor = () => {
        setNewColor("");
        setShowAddColor(false);
        setIsAddingColor(false);
        setData("color", "");
    };

    return (
        <Modal show={show} onClose={handleClose} maxWidth="2xl">
            <div className="flex flex-col max-h-[90vh]">
                {/* Fixed Header */}
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                        Add New Item
                    </h2>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Create a new item with the specified details.
                    </p>
                </div>

                <form
                    onSubmit={submit}
                    className="flex flex-col flex-1 min-h-0"
                >
                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Item ID */}
                            <div>
                                <InputLabel htmlFor="item_id" value="Item ID" />
                                <TextInput
                                    id="item_id"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={data.item_id}
                                    onChange={(e) =>
                                        setData("item_id", e.target.value)
                                    }
                                    required
                                    placeholder="e.g., ITM-000001"
                                />
                                <InputError
                                    message={errors.item_id}
                                    className="mt-2"
                                />
                            </div>

                            {/* SKU ID */}
                            <div>
                                <InputLabel htmlFor="sku_id" value="SKU ID" />
                                <TextInput
                                    id="sku_id"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={data.sku_id}
                                    onChange={(e) =>
                                        setData("sku_id", e.target.value)
                                    }
                                    required
                                />
                                <InputError
                                    message={errors.sku_id}
                                    className="mt-2"
                                />
                            </div>

                            {/* Barcode */}
                            <div>
                                <InputLabel htmlFor="barcode" value="Barcode" />
                                <TextInput
                                    id="barcode"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={data.barcode}
                                    onChange={(e) =>
                                        setData("barcode", e.target.value)
                                    }
                                    required
                                />
                                <InputError
                                    message={errors.barcode}
                                    className="mt-2"
                                />
                            </div>

                            {/* Item Name */}
                            <div>
                                <InputLabel
                                    htmlFor="item_name"
                                    value="Item Name"
                                />
                                <TextInput
                                    id="item_name"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={data.item_name}
                                    onChange={(e) =>
                                        setData("item_name", e.target.value)
                                    }
                                    required
                                />
                                <InputError
                                    message={errors.item_name}
                                    className="mt-2"
                                />
                            </div>

                            {/* Brand */}
                            <div>
                                <InputLabel htmlFor="brand" value="Brand" />
                                <select
                                    id="brand"
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                    value={data.brand}
                                    onChange={(e) => {
                                        if (
                                            e.target.value === "ADD_NEW_BRAND"
                                        ) {
                                            setShowAddBrand(true);
                                        } else {
                                            handleBrandChange(e.target.value);
                                        }
                                    }}
                                    required
                                >
                                    <option value="">Select Brand</option>
                                    {brands.map((brand) => (
                                        <option
                                            key={brand.id || brand}
                                            value={brand.name || brand}
                                        >
                                            {brand.name || brand}
                                        </option>
                                    ))}
                                    <option
                                        value="ADD_NEW_BRAND"
                                        className="font-semibold text-blue-600 dark:text-blue-400"
                                    >
                                        + Add New Brand
                                    </option>
                                </select>
                                <InputError
                                    message={errors.brand}
                                    className="mt-2"
                                />
                            </div>

                            {/* Model */}
                            <div>
                                <InputLabel htmlFor="model" value="Model" />
                                <select
                                    id="model"
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                    value={data.model}
                                    onChange={(e) => {
                                        if (
                                            e.target.value === "ADD_NEW_MODEL"
                                        ) {
                                            setShowAddModel(true);
                                        } else {
                                            handleModelChange(e.target.value);
                                        }
                                    }}
                                    required
                                    disabled={!data.brand}
                                >
                                    <option value="">
                                        {!data.brand
                                            ? "Select Brand First"
                                            : "Select Model"}
                                    </option>
                                    {filteredModels.map((model) => (
                                        <option
                                            key={model.id || model}
                                            value={model.name || model}
                                        >
                                            {model.name || model}
                                        </option>
                                    ))}
                                    {data.brand && (
                                        <option
                                            value="ADD_NEW_MODEL"
                                            className="font-semibold text-blue-600 dark:text-blue-400"
                                        >
                                            + Add New Model
                                        </option>
                                    )}
                                </select>
                                <InputError
                                    message={errors.model}
                                    className="mt-2"
                                />
                            </div>

                            {/* Color */}
                            <div>
                                <InputLabel htmlFor="color" value="Color" />
                                <select
                                    id="color"
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                    value={data.color}
                                    onChange={(e) => {
                                        if (
                                            e.target.value === "ADD_NEW_COLOR"
                                        ) {
                                            setShowAddColor(true);
                                        } else {
                                            setData("color", e.target.value);
                                        }
                                    }}
                                    required
                                    disabled={!data.brand || !data.model}
                                >
                                    <option value="">
                                        {!data.brand
                                            ? "Select Brand First"
                                            : !data.model
                                            ? "Select Model First"
                                            : "Select Color"}
                                    </option>
                                    {filteredColors.map((color) => (
                                        <option
                                            key={color.id || color}
                                            value={color.name || color}
                                        >
                                            {color.name || color}
                                        </option>
                                    ))}
                                    {data.brand && data.model && (
                                        <option
                                            value="ADD_NEW_COLOR"
                                            className="font-semibold text-blue-600 dark:text-blue-400"
                                        >
                                            + Add New Color
                                        </option>
                                    )}
                                </select>
                                <InputError
                                    message={errors.color}
                                    className="mt-2"
                                />
                            </div>

                            {/* Picture */}
                            <div>
                                <InputLabel
                                    htmlFor="picture"
                                    value="Item Picture"
                                />
                                <input
                                    id="picture"
                                    type="file"
                                    accept="image/*"
                                    className="mt-1 block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                    onChange={(e) =>
                                        setData("picture", e.target.files[0])
                                    }
                                    required
                                />
                                <InputError
                                    message={errors.picture}
                                    className="mt-2"
                                />
                            </div>

                            {/* Cost Price */}
                            <div>
                                <InputLabel
                                    htmlFor="cost_price"
                                    value="Cost Price (RM)"
                                />
                                <TextInput
                                    id="cost_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="mt-1 block w-full"
                                    value={data.cost_price}
                                    onChange={(e) =>
                                        setData("cost_price", e.target.value)
                                    }
                                    required
                                />
                                <InputError
                                    message={errors.cost_price}
                                    className="mt-2"
                                />
                            </div>

                            {/* Retail Price */}
                            <div>
                                <InputLabel
                                    htmlFor="retail_price"
                                    value="Retail Price (RM)"
                                />
                                <TextInput
                                    id="retail_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    className="mt-1 block w-full"
                                    value={data.retail_price}
                                    onChange={(e) =>
                                        setData("retail_price", e.target.value)
                                    }
                                    required
                                />
                                <InputError
                                    message={errors.retail_price}
                                    className="mt-2"
                                />
                            </div>

                            {/* Description */}
                            <div className="md:col-span-2">
                                <InputLabel
                                    htmlFor="description"
                                    value="Description"
                                />
                                <textarea
                                    id="description"
                                    rows="3"
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                    value={data.description}
                                    onChange={(e) =>
                                        setData("description", e.target.value)
                                    }
                                    placeholder="Enter item description..."
                                    required
                                />
                                <InputError
                                    message={errors.description}
                                    className="mt-2"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Fixed Footer */}
                    <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                        <div className="flex items-center justify-end gap-4">
                            <SecondaryButton
                                onClick={handleClose}
                                disabled={processing}
                            >
                                Cancel
                            </SecondaryButton>
                            <PrimaryButton disabled={processing}>
                                {processing ? "Creating..." : "Create Item"}
                            </PrimaryButton>
                        </div>
                    </div>
                </form>
            </div>

            {/* Add Brand Modal */}
            {showAddBrand && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-96">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                            Add New Brand
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <InputLabel
                                    htmlFor="new_brand"
                                    value="Brand Name"
                                />
                                <TextInput
                                    id="new_brand"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={newBrand}
                                    onChange={(e) =>
                                        setNewBrand(e.target.value)
                                    }
                                    placeholder="Enter brand name"
                                />
                            </div>
                            <div className="flex justify-end gap-2">
                                <SecondaryButton onClick={handleCancelAddBrand}>
                                    Cancel
                                </SecondaryButton>
                                <PrimaryButton
                                    onClick={handleAddBrand}
                                    disabled={isAddingBrand}
                                >
                                    {isAddingBrand ? "Adding..." : "Add Brand"}
                                </PrimaryButton>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Model Modal */}
            {showAddModel && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-96">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                            Add New Model for {data.brand}
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <InputLabel
                                    htmlFor="new_model"
                                    value="Model Name"
                                />
                                <TextInput
                                    id="new_model"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={newModel}
                                    onChange={(e) =>
                                        setNewModel(e.target.value)
                                    }
                                    placeholder="Enter model name"
                                />
                            </div>
                            <div className="flex justify-end gap-2">
                                <SecondaryButton onClick={handleCancelAddModel}>
                                    Cancel
                                </SecondaryButton>
                                <PrimaryButton
                                    onClick={handleAddModel}
                                    disabled={isAddingModel}
                                >
                                    {isAddingModel ? "Adding..." : "Add Model"}
                                </PrimaryButton>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Color Modal */}
            {showAddColor && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-96">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                            Add New Color
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <InputLabel
                                    htmlFor="new_color"
                                    value="Color Name"
                                />
                                <TextInput
                                    id="new_color"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={newColor}
                                    onChange={(e) =>
                                        setNewColor(e.target.value)
                                    }
                                    placeholder="Enter color name"
                                />
                            </div>

                            <div className="flex justify-end gap-2">
                                <SecondaryButton onClick={handleCancelAddColor}>
                                    Cancel
                                </SecondaryButton>
                                <PrimaryButton
                                    onClick={handleAddColor}
                                    disabled={isAddingColor}
                                >
                                    {isAddingColor ? "Adding..." : "Add Color"}
                                </PrimaryButton>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </Modal>
    );
}
