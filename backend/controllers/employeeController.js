
import Employee from "../model/employee.js";

// GET - Fetch all employees
export const getEmployees = async (req, res) => {
  try {
    const employees = await Employee.find();

    res.status(200).json(employees);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// POST - Add a new employee
export const addEmployee = async (req, res) => {
  try {
    const { name, email } = req.body;

    const existingEmployee = await Employee.findOne({ email });

    if (existingEmployee) {
      return res.status(400).json({
        message: "Employee email already exists"
      });
    }

    const employee = await Employee.create({
      name,
      email
    });

    res.status(201).json({
      message: "Employee added successfully",
      employee
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// PUT - Update an employee
export const updateEmployee = async (req, res) => {
  try {
    const { name, email } = req.body;

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { name, email },
      {
        new: true,
        runValidators: true
      }
    );

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    res.status(200).json({
      message: "Employee updated successfully",
      employee
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

// DELETE - Delete an employee
export const deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    res.status(200).json({
      message: "Employee deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
