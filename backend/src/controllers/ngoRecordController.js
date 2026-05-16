import { NgoRecord } from "../models/ngoRecord.model.js";

export const addNgoRecord = async (req, res) => {
  try {
    const {
      beneficiaryName,
      age,
      gender,
      location,
      contactNumber,
      activityType,
      remarks,
      date,
      startDate,
      endDate,
      status,
    } = req.body;

    if (
      !beneficiaryName ||
      !age ||
      !gender ||
      !location ||
      !contactNumber ||
      !activityType ||
      !remarks ||
      !date ||
      !startDate ||
      !endDate ||
      !status
    ) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const record = await NgoRecord.create({
      beneficiaryName,
      age,
      gender,
      location,
      contactNumber,
      activityType,
      remarks,
      date,
      startDate,
      endDate,
      status,
    });

    return res.status(201).json({
      message: "Record submitted successfully",
      data: record,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error while saving record",
      error: error.message,
    });
  }
};

export const getNgoRecords = async (req, res) => {
  try {
    const records = await NgoRecord.find().sort({ createdAt: -1 });

    return res.status(200).json({
      totalBeneficiaries: records.length,
      totalActivities: records.length,
      data: records,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error while fetching records",
      error: error.message,
    });
  }
};

export const updateNgoRecord = async (req, res) => {
  try {
    const {
      beneficiaryName,
      age,
      gender,
      location,
      contactNumber,
      activityType,
      remarks,
      date,
      startDate,
      endDate,
      status,
    } = req.body;

    if (
      !beneficiaryName ||
      !age ||
      !gender ||
      !location ||
      !contactNumber ||
      !activityType ||
      !remarks ||
      !date ||
      !startDate ||
      !endDate ||
      !status
    ) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    const record = await NgoRecord.findByIdAndUpdate(
      req.params.id,
      {
        beneficiaryName,
        age,
        gender,
        location,
        contactNumber,
        activityType,
        remarks,
        date,
        startDate,
        endDate,
        status,
      },
      { new: true, runValidators: true }
    );

    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }

    return res.status(200).json({
      message: "Record updated successfully",
      data: record,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error while updating record",
      error: error.message,
    });
  }
};

export const deleteNgoRecord = async (req, res) => {
  try {
    const record = await NgoRecord.findByIdAndDelete(req.params.id);

    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }

    return res.status(200).json({
      message: "Record deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error while deleting record",
      error: error.message,
    });
  }
};
