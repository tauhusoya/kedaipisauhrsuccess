import { useState, useEffect } from "react";
import { useForm, router } from "@inertiajs/react";
import Modal from "@/Components/Modal";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import PrimaryButton from "@/Components/PrimaryButton";
import SecondaryButton from "@/Components/SecondaryButton";
import TextInput from "@/Components/TextInput";
import { toast } from "@/utils/toast";

export default function EditItemModal({
    show,
    onClose,
    item,
    brands,
    models,
    colors,
}) {
    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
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
    const [isUpdating, setIsUpdating] = useState(false);

    // Update form data when item changes or modal opens
    useEffect(() => {
        if (item && show) {
            // Clear any previous errors
            clearErrors();

            setData({
                item_id: item.item_id || "",
                sku_id: item.sku_id || "",
                barcode: item.barcode || "",
                item_name: item.item_name || "",
                brand: item.brand || "",
                model: item.model || "",
                color: item.color || "",
                description: item.description || "",
                picture: null,
                cost_price: item.cost_price || "",
                retail_price: item.retail_price || "",
            });
        }
    }, [item, show]);

    // Initialize filtered models when item changes
    useEffect(() => {
        if (item && brands && models && show) {
            console.log("EditModal: Filtering models for item:", item);
            console.log("EditModal: Available brands:", brands);
            console.log("EditModal: Available models:", models);
            console.log("EditModal: Item brand:", item.brand);

            const brand = brands.find((b) => (b.name || b) === item.brand);
            console.log("EditModal: Found brand:", brand);

            if (brand) {
                const brandId = brand.id || brand;
                console.log("EditModal: Brand ID:", brandId);

                const brandModels = models.filter((m) => {
                    const matches =
                        m.brand_id === brandId ||
                        m.brand === item.brand ||
                        (m.name || m) === item.model; // Fallback: include if it matches the current model
                    console.log(
                        `EditModal: Model ${m.name || m} matches brand:`,
                        matches,
                        {
                            model_brand_id: m.brand_id,
                            model_brand: m.brand,
                            target_brand_id: brandId,
                            target_brand: item.brand,
                            is_current_model: (m.name || m) === item.model,
                        }
                    );
                    return matches;
                });
                console.log("EditModal: Filtered models:", brandModels);
                setFilteredModels(brandModels);

                // Also filter colors based on the current model
                if (item.model && colors) {
                    const selectedModel = models.find(
                        (m) => (m.name || m) === item.model
                    );
                    if (selectedModel) {
                        const modelId = selectedModel.id || selectedModel;
                        const modelColors = colors.filter((c) => {
                            const matches =
                                c.model_id === modelId ||
                                c.model === item.model ||
                                (c.name || c) === item.color; // Fallback: include if it matches current color
                            return matches;
                        });
                        console.log("EditModal: Filtered colors:", modelColors);
                        setFilteredColors(modelColors);
                    } else {
                        setFilteredColors([]);
                    }
                }
            } else {
                console.log("EditModal: Brand not found, clearing models");
                setFilteredModels([]);
            }
        }
    }, [item, brands, models, show]);

    const submit = (e) => {
        e.preventDefault();

        console.log("Edit Item Form Data:", data);
        console.log("Item being edited:", item);

        // Set updating state
        setIsUpdating(true);

        // Check if there's a new picture file
        const hasPictureFile = data.picture && data.picture instanceof File;
        console.log("Has picture file:", hasPictureFile);

        if (hasPictureFile) {
            // If there's a picture file, use FormData with POST route
            const formData = new FormData();
            formData.append("_method", "PUT");

            Object.keys(data).forEach((key) => {
                if (data[key] !== null && data[key] !== undefined) {
                    formData.append(key, data[key]);
                    console.log(`FormData ${key}:`, data[key]);
                }
            });

            console.log(
                "Submitting with FormData to:",
                route("items.update.post", item.id)
            );

            router.post(route("items.update.post", item.id), formData, {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: (response) => {
                    console.log("POST Update successful:", response);
                    // Backend handles success message via flash
                    setIsUpdating(false);
                    onClose();
                },
                onError: (errors) => {
                    console.error("POST Update failed:", errors);
                    console.error(
                        "POST Update errors details:",
                        JSON.stringify(errors, null, 2)
                    );
                    setIsUpdating(false);
                },
                onFinish: () => {
                    console.log("POST Request finished");
                    setIsUpdating(false);
                },
            });
        } else {
            // If no picture file, use regular PUT request without picture field
            const updateData = { ...data };
            delete updateData.picture; // Remove picture field if no new file

            console.log(
                "Submitting without picture to:",
                route("items.update", item.id)
            );
            console.log("Update data:", updateData);

            router.put(route("items.update", item.id), updateData, {
                preserveScroll: true,
                onSuccess: (response) => {
                    console.log("PUT Update successful:", response);
                    // Backend handles success message via flash
                    setIsUpdating(false);
                    onClose();
                },
                onError: (errors) => {
                    console.error("PUT Update failed:", errors);
                    console.error(
                        "PUT Update errors details:",
                        JSON.stringify(errors, null, 2)
                    );
                    setIsUpdating(false);
                },
                onFinish: () => {
                    console.log("PUT Request finished");
                    setIsUpdating(false);
                },
            });
        }
    };

    const handleClose = () => {
        reset();
        setFilteredModels([]);
        setIsUpdating(false);
        onClose();
    };

    const handleBrandChange = (brandName) => {
        setData("brand", brandName);
        setData("model", ""); // Reset model when brand changes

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
    };

    if (!item) return null;

    return (
        <Modal show={show} onClose={handleClose} maxWidth="2xl">
            <div className="flex flex-col max-h-[90vh]">
                {/* Fixed Header */}
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                        Edit Item
                    </h2>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        Update the item details below.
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
                                    onChange={(e) =>
                                        handleBrandChange(e.target.value)
                                    }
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
                                    onChange={(e) =>
                                        setData("model", e.target.value)
                                    }
                                    required
                                    disabled={!data.brand}
                                >
                                    <option value="">Select Model</option>
                                    {filteredModels.map((model) => (
                                        <option
                                            key={model.id || model}
                                            value={model.name || model}
                                        >
                                            {model.name || model}
                                        </option>
                                    ))}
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
                                    className="mt-1 block w-full border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 focus:border-indigo-500 dark:focus:border-indigo-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 rounded-md shadow-sm"
                                    value={data.color}
                                    onChange={(e) =>
                                        setData("color", e.target.value)
                                    }
                                    required
                                >
                                    <option value="">Select Color</option>
                                    {colors.map((color) => (
                                        <option
                                            key={color.id || color}
                                            value={color.name || color}
                                        >
                                            {color.name || color}
                                        </option>
                                    ))}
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
                                />
                                <InputError
                                    message={errors.picture}
                                    className="mt-2"
                                />
                                {item.picture && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        Current: {item.picture}
                                    </p>
                                )}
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
                            <PrimaryButton disabled={processing || isUpdating}>
                                {processing || isUpdating
                                    ? "Updating..."
                                    : "Update Item"}
                            </PrimaryButton>
                        </div>
                    </div>
                </form>
            </div>
        </Modal>
    );
}
